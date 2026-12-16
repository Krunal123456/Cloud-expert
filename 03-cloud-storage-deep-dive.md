# 03 — Google Cloud Storage (GCS) Deep Dive (Noob to Expert)

> **Goal of this module:** Understand what Object Storage actually is (and how it differs from a regular hard drive), master every Cloud Storage feature (Storage Classes, Autoclass, Dual/Multi-Regions, Turbo Replication, Anywhere Cache, Soft Delete, Bucket Lock, UBLA, Signed URLs), and avoid costly retrieval/egress traps.

[← Previous: Compute Engine & v4 Machines](./02-compute-engine-and-v4-machines.md) | [Back to Roadmap](./README.md) | [Next: BigQuery Deep Dive →](./04-bigquery-deep-dive.md)

---

## Table of Contents
1. [Level 0 (Noob): What Is Cloud Storage? (Object vs File vs Block)](#level-0-noob-what-is-cloud-storage)
2. [Level 1: Core Architecture — Buckets, Objects & Namespaces](#level-1-core-architecture)
3. [Level 2: Storage Classes & Autoclass (Exact Pricing & Traps)](#level-2-storage-classes--autoclass)
4. [Level 2: Locations & Replication (Region vs Dual-Region vs Multi-Region)](#level-2-locations--replication)
5. [Level 2: Performance Features (Anywhere Cache, Composite Uploads, gcsfuse)](#level-2-performance-features)
6. [Level 2: Security, Governance & Data Protection](#level-2-security-governance--data-protection)
7. [Level 3 (Expert): Lifecycle Rules, Transfer Service & Cost Gotchas](#level-3-expert-lifecycle-rules-transfer-service--cost-gotchas)
8. [Level 3 (Expert): Essential `gcloud storage` Commands](#level-3-expert-essential-gcloud-storage-commands)
9. [Level 4: Storage Decision Matrix & Self-Check](#level-4-storage-decision-matrix--self-check)

---

## Level 0 (Noob): What Is Cloud Storage?

Think of three different ways to store things in real life:
1. **Block Storage (Hyperdisk / Persistent Disk):** Like the **internal SSD inside your laptop**. Super fast, attached to *one* computer (VM) at a time, formatted into sectors/blocks, ideal for operating systems and databases (Postgres/MySQL).
2. **File Storage (Filestore / NFS / SMB):** Like a **shared office network folder (Google Drive / NAS)** where 50 laptops mount the same folder tree (`//server/shared/docs/`) and edit files concurrently with POSIX file locks.
3. **Object Storage (Google Cloud Storage / GCS):** Like a **valet warehouse of infinite size**. You hand over an item (video, CSV, Parquet file, model weights, backup) and get a unique ticket/URL (`gs://my-bucket/videos/intro.mp4`). You don't pick a drive size (it scales from 1 byte to exabytes automatically), you don't mount it as an OS boot drive, and you access it over HTTPS APIs!

### Why Everyone Uses Cloud Storage
- **Serverless:** Zero capacity planning, zero disk resizing, zero server patching.
- **11 Nines of Durability (99.999999999%):** Google breaks objects into redundant chunks with erasure coding across multiple failure domains. Storing 10 million objects for 10,000 years would statistically lose ~1 object.
- **Data Lake Foundation:** Almost every BigQuery pipeline, Spark job, and Vertex AI training run reads/writes directly from/to GCS!

---

## Level 1: Core Architecture

```mermaid
flowchart LR
    Client["App / Browser / BigQuery / Vertex AI"] -->|HTTPS REST or gRPC| GCS["GCS Global Endpoint\nStrong Global Consistency"]
    GCS --> Bucket["Bucket: gs://company-datalake-prod\nGlobal unique name, Region, Class, IAM"]
    Bucket --> Obj1["Object: raw/2026/sales.parquet\nData + Metadata + Version ID"]
    Bucket --> Cache["Optional: Anywhere Cache\nRegional SSD Read Cache for AI/Analytics"]
```

### 4 Core Architectural Truths
1. **Globally Unique Bucket Names:** Bucket names (`my-app-assets`) share one **global namespace** across ALL GCP customers! Never put secrets in bucket names, and prefix them with your org/project (e.g., `acme-prod-ml-datasets-us`).
2. **Objects Are Immutable:** You cannot "edit line 5" of an object in GCS like a file on Linux. To change an object, you upload a new version (overwrite) or compose chunks into a new object.
3. **Flat Namespace vs. Hierarchical Namespace (HNS):**
   - *Default (Flat):* When you upload `2026/12/report.csv`, there is no real `2026/` folder — `"2026/12/report.csv"` is just a long filename with slashes! Moving a "folder" of 1 million objects meant copying + deleting 1 million objects one by one.
   - *Hierarchical Namespace (HNS):* Optional bucket setting at creation time! Gives **real folder objects**, atomic instant `mv`/rename of folders with millions of files, and **higher QPS** — specifically built for **AI training, Spark/Hadoop, and data lakes**.
4. **Strong Global Consistency:** Unlike older cloud object stores that used to have "eventual consistency" delays, GCS guarantees **immediate read-after-write consistency** globally for creates, overwrites, deletes, and IAM changes.

---

## Level 2: Storage Classes & Autoclass

All 4 storage classes share the **exact same API, sub-second first-byte latency, and 99.999999999% durability**. They differ ONLY in **monthly storage price vs retrieval/operation fees vs minimum storage duration**.

| Storage Class | CLI Name | Typical Price (`us-central1`)* | Minimum Storage Duration | Retrieval Fee (per GB read) | Ideal Use Case |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Standard** | `STANDARD` | **~\$0.020 / GB/mo** | **None (0 days)** | **\$0 (Free)** | Hot data: websites, streaming videos, active ML datasets, frequent analytics |
| **Nearline** | `NEARLINE` | **~\$0.010 / GB/mo** | **30 days** | **~\$0.01 / GB** | Accessed ~once a month (monthly backups, long-tail media) |
| **Coldline** | `COLDLINE` | **~\$0.004 / GB/mo** | **90 days** | **~\$0.02 / GB** | Accessed ~once a quarter (disaster recovery, quarterly audits) |
| **Archive** | `ARCHIVE` | **~\$0.0012 / GB/mo** | **365 days** | **~\$0.05 / GB** | Accessed < once a year (7-year legal/medical/compliance retention) |

*\*Multi-region & Dual-region prices are higher (e.g., US Multi-Region Standard is ~\$0.026/GB/mo).*

### Early Deletion Trap (Critical!)
If you upload a 10 TB backup to **Archive** (365-day minimum) and delete or overwrite it **10 days later**, you STILL pay for the remaining **355 days** of Archive storage!
- **Rule:** Never put frequently overwritten or short-lived temp files in Nearline/Coldline/Archive.

### Autoclass (Zero-Guesswork Tiering)
- **What it is:** A bucket setting where Google tracks the last-accessed timestamp of every single object and automatically moves cold objects down (`Standard → Nearline → Coldline → Archive`), and **promotes an object back to Standard on read without early-deletion or retrieval fees!**
- **Pricing trade-off:** Small per-object management fee (a few cents per 1,000 objects/month) + standard storage rate of whichever class each object is in.
- **Expert Tip:** Great for unpredictable access patterns, **bad** if you have billions of tiny 1 KB files (per-object management fee adds up — bundle small files first!).

---

## Level 2: Locations & Replication

| Location Type | Example | Availability SLA | Best For |
| :--- | :--- | :--- | :--- |
| **Region** | `us-central1` | 99.99% (Standard) / 99.9% (Archive) | Lowest cost & fastest speed when Compute/BigQuery/Vertex AI runs in the **same region** (`us-central1` → `us-central1` = zero cross-region transfer fees!) |
| **Dual-Region** | `us-central1` + `us-east1` | 99.99% | Compliance + fast active-active regional failover. Supports **Turbo Replication** (**15-minute RPO SLA** for 99.9% of new objects!) |
| **Multi-Region** | `US`, `EU`, `ASIA` | **99.99% / 99.95%** | Serving global end-users directly (websites, public downloads, CDN origin) across a whole continent |

> [!TIP]
> **Expert Cost Rule:** For internal ML training (Vertex AI) and Data Warehousing (BigQuery), put your GCS bucket in a **single Region** matching your compute (e.g., `us-central1`). Putting internal pipelines in a Multi-Region (`US`) costs ~30% more per GB *and* can trigger cross-region data transfer fees if compute runs in a different region than where Google happens to read!

---

## Level 2: Performance Features

1. **Anywhere Cache (SSD Read Cache for AI & Analytics):**
   - When 100 GPU/TPU VMs read the same 2 TB training dataset from GCS over and over, network reads from central storage become a bottleneck (and multi-region reads cost egress).
   - **Anywhere Cache** deploys a zonal **NVMe SSD cache** right next to your Compute/GKE/Vertex AI nodes — slashing read latency by up to 70% and eliminating repeated remote read fees!
2. **Parallel Composite Uploads (`gcloud storage cp`):**
   - Splits huge files (e.g., 100 GB model checkpoint) into chunks, uploads all chunks simultaneously in parallel, and merges them server-side into one object.
3. **Cloud Storage FUSE (`gcsfuse`):**
   - Mounts a GCS bucket as a Linux directory (`/mnt/gcs-data`) inside Compute Engine, GKE, or Vertex AI so legacy Python/PyTorch scripts that only know `open("/mnt/gcs-data/img.png")` work without rewriting code! *(Note: not true POSIX — avoid for databases or heavy random writes.)*

---

## Level 2: Security, Governance & Data Protection

1. **Uniform Bucket-Level Access (UBLA) — ALWAYS Enable:**
   - Legacy GCS allowed per-object ACLs (nightmare to audit!). UBLA disables ACLs and enforces **100% IAM-based access**, which is simpler, auditable, and required for many security policies.
2. **Public Access Prevention (PAP):**
   - Enforced by default on modern buckets so nobody can accidentally grant `allUsers` public read access to customer PII.
3. **Signed URLs (Temporary VIP Pass):**
   - Want a user's browser to upload a 500 MB video directly to GCS (or download a private invoice) for 15 minutes **without giving them a Google account**? Your backend generates a cryptographically signed URL valid for 15 minutes. Zero proxy bottleneck on your API server!
4. **Object Versioning:**
   - Keeps old versions of an object whenever it is overwritten or deleted (protects against accidental `rm` or ransomware, at the cost of storing old versions).
5. **Soft Delete (Default Safety Net!):**
   - Enabled by default (7 days, configurable up to 90 days): deleted objects go into a hidden "recycle bin" so an accidental `gcloud storage rm -r` can be restored within the retention window! *(Expert warning: Soft-deleted objects still bill for storage until the soft-delete window expires — set to `0` for temporary scratch buckets!)*
6. **Bucket Lock & Object Retention (WORM — Write Once, Read Many):**
   - Locks a retention policy (e.g., "cannot delete for 7 years") for SEC/HIPAA/FINRA compliance — **even the Project Owner or Google support cannot delete objects early once locked!**
7. **Encryption Options:**
   - **Google-managed keys (GMEK):** Default AES-256 encryption at rest.
   - **CMEK (Customer-Managed):** Keys stored in Cloud KMS (you can revoke/rotate them).
   - **CSEK (Customer-Supplied):** You pass your own 256-bit AES key on every API call (Google never stores the key).

---

## Level 3 (Expert): Lifecycle Rules, Transfer Service & Cost Gotchas

### Automated Lifecycle Management (JSON Policy Example)
Instead of paying Standard rates forever, attach a Lifecycle rule to downgrade old logs and purge stale versions:
```json
{
  "lifecycle": {
    "rule": [
      {
        "action": { "type": "SetStorageClass", "storageClass": "NEARLINE" },
        "condition": { "age": 30, "matchesStorageClass": ["STANDARD"] }
      },
      {
        "action": { "type": "SetStorageClass", "storageClass": "ARCHIVE" },
        "condition": { "age": 90, "matchesStorageClass": ["NEARLINE"] }
      },
      {
        "action": { "type": "Delete" },
        "condition": { "age": 365 }
      },
      {
        "action": { "type": "Delete" },
        "condition": { "numNewerVersions": 3, "isLive": false }
      }
    ]
  }
}
```

### Moving Massive Data Into GCS
- **< 10 TB:** `gcloud storage cp` / `rsync` (fast parallel CLI, replaces legacy `gsutil`!).
- **10 TB – Petabytes (from AWS S3, Azure Blob, HTTP, or On-Premises):** **Storage Transfer Service (STS)** — serverless managed transfer with scheduling, bandwidth throttling, and checksum verification.
- **Slow/No Internet (100 TB+ on-prem):** **Transfer Appliance** — Google ships you a ruggedized encrypted server rack, you copy data locally, and ship it back via courier to Google!

### Top 4 GCS Cost Traps
1. **Millions of Tiny Operations:** Uploading/listing 100 million tiny 1 KB JSON files triggers **Class A** operation fees (`~$0.05` per 10,000 ops = `\$500` just to write them!). Batch tiny files into Parquet/TFRecord/tar shards!
2. **Forgotten Soft-Delete / Noncurrent Versions:** Deleting 50 TB of scratch data with Soft Delete or Versioning enabled means you *still pay* for that 50 TB until lifecycle/soft-delete expires!
3. **Internet Egress:** Serving 50 TB of video straight from GCS to internet users costs ~\$0.12/GB (~\$6,000) unless fronted by **Cloud CDN** (cache hit egress is much cheaper) or compressed/cached properly.
4. **Colder Class + Frequent Reads:** Putting frequently read files in `Archive` saves `\$0.0188/GB/mo` on storage, then costs `\$0.05/GB` *every time you read it*!

---

## Level 3 (Expert): Essential `gcloud storage` Commands

> **Modern Note:** Always prefer `gcloud storage` over legacy `gsutil` — it is dramatically faster for parallel transfers and shares unified `gcloud` auth.

```bash
# 1. Create a secure, regional, HNS-enabled bucket with UBLA & Soft Delete
gcloud storage buckets create gs://acme-ml-lake-us-central1 \
  --location=us-central1 \
  --default-storage-class=STANDARD \
  --uniform-bucket-level-access \
  --enable-hierarchical-namespace \
  --soft-delete-duration=7d

# 2. Fast parallel upload / sync of a local folder
gcloud storage cp -r ./dataset/ gs://acme-ml-lake-us-central1/raw/
gcloud storage rsync ./local-dir gs://acme-ml-lake-us-central1/mirror/ --delete-unmatched-destination-objects

# 3. Generate a 15-minute Signed URL (requires service account impersonation or key)
gcloud storage sign-url gs://acme-ml-lake-us-central1/report.pdf \
  --duration=15m \
  --impersonate-service-account=signer@my-project.iam.gserviceaccount.com

# 4. Apply a lifecycle policy JSON
gcloud storage buckets update gs://acme-ml-lake-us-central1 --lifecycle-file=lifecycle.json

# 5. Check total size of a bucket/prefix
gcloud storage du -s --readable-sizes gs://acme-ml-lake-us-central1/
```

---

## Level 4: Storage Decision Matrix & Self-Check

| Need | Best Storage Choice |
| :--- | :--- |
| Boot disk or Postgres/MySQL block device on GCE | **Hyperdisk Balanced / Extreme** |
| Shared POSIX filesystem across multiple VMs/GKE pods | **Cloud Filestore** |
| Data lake, images, videos, backups, model checkpoints | **Cloud Storage (GCS)** |
| Unpredictable access frequency on medium/large files | **GCS with Autoclass** |
| ML training on 10M+ files with folder renames | **GCS with Hierarchical Namespace + Anywhere Cache** |

### Quick Self-Check
1. **Your finance team deletes 20 TB of temporary Parquet files from a bucket, yet your storage bill stays the same for a week. Why?**
   - *Answer:* **Soft Delete** (7-day default) or **Object Versioning** kept the deleted objects in recoverable storage, which still bills until purged.
2. **You store 10 TB of logs in `Archive` class, and 5 days later realize a script uploaded the wrong files, so you overwrite all 10 TB. What happens to your bill?**
   - *Answer:* You trigger the **365-day early deletion charge** on the original 10 TB (paying for the remaining 360 days) *plus* start billing on the new 10 TB!
3. **Why should you use `gcloud storage` instead of `gsutil`?**
   - *Answer:* `gcloud storage` uses a newer parallel transfer architecture that is significantly faster, actively maintained, and shares standard `gcloud` CLI flags/auth.

[← Previous: Compute Engine & v4 Machines](./02-compute-engine-and-v4-machines.md) | [Back to Roadmap](./README.md) | [Next: BigQuery Deep Dive →](./04-bigquery-deep-dive.md)
