# 03 — Google Cloud Storage (GCS) Deep Dive (Noob to Expert)

> **Goal of this module:** Understand what Object Storage actually is (and how it differs from Compute Engine Hyperdisks and Filestore), master every Cloud Storage feature (Storage Classes, Autoclass, Dual/Multi-Regions, Turbo Replication, HNS, Anywhere Cache, `gcsfuse`, Soft Delete, Bucket Lock, UBLA, Signed URLs), and avoid costly retrieval/egress traps.

[← Previous: Kubernetes & GKE](./02-kubernetes-gke.md) | [Back to Roadmap](./README.md) | [Next: BigQuery →](./04-bigquery.md)

---

## Table of Contents
1. [Level 0 (Noob): What Is Cloud Storage? (Object vs File vs Block)](#level-0-noob-what-is-cloud-storage)
2. [Level 1: Core Architecture — Buckets, Objects, HNS & Consistency](#level-1-core-architecture)
3. [Level 2: Storage Classes, Early Deletion Trap & Autoclass](#level-2-storage-classes-early-deletion-trap--autoclass)
4. [Level 2: Locations & Replication (Region vs Dual-Region vs Multi-Region)](#level-2-locations--replication)
5. [Level 2: Performance Features (Anywhere Cache, Composite Uploads, gcsfuse)](#level-2-performance-features)
6. [Level 2: Security, Governance & Signed URLs](#level-2-security-governance--signed-urls)
7. [Level 3 (Expert): Lifecycle Rules, Transfer Service & Cost Gotchas](#level-3-expert-lifecycle-rules-transfer-service--cost-gotchas)
8. [Level 3 (Expert): Essential `gcloud storage` Commands](#level-3-expert-essential-gcloud-storage-commands)
9. [Level 4: Storage Decision Matrix & Self-Check](#level-4-storage-decision-matrix--self-check)

---

## Level 0 (Noob): What Is Cloud Storage?

![Sketch: Block (Hyperdisk) vs File (Filestore) vs Object (Cloud Storage)](./app/sketches/03-gcs-block-file-object.svg)

Think of three different ways to store things in GCP:
1. **Block Storage (Compute Engine Hyperdisk / PD):** Like the **internal SSD inside your laptop**. Ultra-fast, formatted into blocks/sectors, attached to a VM (or GKE `StatefulSet` PVC) for OS boots and relational databases.
2. **File Storage (Cloud Filestore / NFS):** Like a **shared office network drive** where dozens of Compute Engine VMs or GKE Pods mount `/mnt/shared` concurrently with POSIX file locks.
3. **Object Storage (Google Cloud Storage / GCS):** Like a **valet warehouse of infinite size**. You hand over an item (video, CSV, Parquet file, model checkpoint, PDF) and get a unique address (`gs://my-bucket/videos/intro.mp4`). You never pick a disk size (it scales from 1 byte to exabytes automatically), you don't format partitions, and every read/write works over HTTPS APIs!

### Why GCS Is the Foundation of the Other 4 Pillars
- **Serverless:** Zero capacity planning, zero disk resizing, zero server patching.
- **11 Nines of Durability (99.999999999%):** Google breaks objects into erasure-coded chunks across multiple failure domains.
- **Central Glue:** **Compute Engine** snapshots/backups, **GKE** `gcsfuse` model weights, **BigQuery** `bq load` & **BigLake** lakes, and **Vertex AI** training datasets/checkpoints ALL sit in Cloud Storage!

---

## Level 1: Core Architecture

1. **Globally Unique Bucket Names:** Bucket names (`my-app-assets`) share **one global namespace across ALL Google Cloud customers**! Never put secrets in bucket names, and prefix them with your org/project/region (e.g., `acme-prod-ml-datasets-us`).
2. **Objects Are Immutable:** You cannot "edit line 5" of an object in GCS like a local text file. To update an object, you upload a new version (overwrite) or compose chunks into a new object.
3. **Strong Global Consistency:** Unlike older cloud object stores that used to have "eventual consistency" delays, GCS guarantees **immediate read-after-write consistency** globally for creates, overwrites, deletes, and IAM changes.
4. **Flat Namespace vs. Hierarchical Namespace (HNS):**
   - *Default (Flat):* When you upload `2026/12/report.csv`, there is no real `2026/` folder — `"2026/12/report.csv"` is just a long filename containing slashes! Moving a "folder" of 1 million objects meant copying + deleting 1 million objects one by one.
   - *Hierarchical Namespace (HNS):* Optional setting enabled **at bucket creation** (`--enable-hierarchical-namespace`). Creates **real directory objects**, atomic instant `mv`/rename of folders with millions of files, and **higher QPS** — specifically built for **Vertex AI training, GKE AI pipelines, and BigQuery/Spark data lakes**.

---

## Level 2: Storage Classes, Early Deletion Trap & Autoclass

![Sketch: GCS Storage Classes, The Early Deletion Trap & Autoclass](./app/sketches/03-gcs-classes-and-autoclass.svg)

All 4 storage classes share the **exact same API, millisecond first-byte latency, and 99.999999999% durability**. Unlike AWS Glacier (which requires waiting hours to restore), **even GCP `Archive` responds in milliseconds!** They differ ONLY in monthly storage price vs minimum storage duration vs retrieval fees:

| Storage Class | CLI Name | Typical Price (`us-central1`)* | Minimum Duration | Retrieval Fee (per GB read) | Ideal Use Case |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Standard** | `STANDARD` | **~\$0.020 / GB/mo** | **None (0 days)** | **\$0 (Free)** | Hot data: web assets, active ML datasets, frequent BigQuery/GKE reads |
| **Nearline** | `NEARLINE` | **~\$0.010 / GB/mo** | **30 days** | **~\$0.01 / GB** | Accessed ~once a month (monthly backups, long-tail media) |
| **Coldline** | `COLDLINE` | **~\$0.004 / GB/mo** | **90 days** | **~\$0.02 / GB** | Accessed ~once a quarter (disaster recovery, quarterly audits) |
| **Archive** | `ARCHIVE` | **~\$0.0012 / GB/mo** | **365 days** | **~\$0.05 / GB** | Accessed < once a year (7-year legal/medical/compliance retention) |

*\*Multi-region & Dual-region prices are higher (e.g., US Multi-Region Standard is ~\$0.026/GB/mo).*

### Early Deletion Trap (Critical!)
If you upload a 10 TB backup to **Archive** (365-day minimum) and delete or overwrite it **10 days later**, you STILL pay for the remaining **355 days** of Archive storage!
- **Rule:** Never put frequently overwritten or short-lived temp files in Nearline, Coldline, or Archive!

### Autoclass (Zero-Guesswork Tiering)
- **What it is:** Enable `--enable-autoclass` and Google automatically tracks the last-accessed timestamp of every object, moving cold files down (`Standard → Nearline → Coldline → Archive`), and **promoting an object back to Standard on read with \$0 retrieval and \$0 early-deletion fees!**
- **Trade-off:** Charges a small per-object monthly management fee (a few cents per 1,000 objects) — awesome for unpredictable medium/large objects, **bad** if you store billions of tiny 1 KB files!

---

## Level 2: Locations & Replication

| Location Type | Example | Availability SLA | Best For |
| :--- | :--- | :--- | :--- |
| **Region** | `us-central1` | 99.99% (Standard) / 99.9% (Archive) | Lowest cost & fastest speed when **GCE / GKE / BigQuery / Vertex AI** runs in the **same region** (`us-central1` → `us-central1` = \$0 cross-region fee!) |
| **Dual-Region** | `us-central1` + `us-east1` | 99.99% | Compliance + active-active regional failover. Supports **Turbo Replication** (**15-minute RPO SLA** for 99.9% of new objects!) |
| **Multi-Region** | `US`, `EU`, `ASIA` | **99.99% / 99.95%** | Serving global end-users directly (websites, public downloads, Cloud CDN origin) across a whole continent |

> [!TIP]
> **Expert Cost Rule:** For internal Vertex AI training, GKE AI serving, and BigQuery lakes, keep your GCS bucket in a **single Region** matching your compute (e.g., `us-central1`). Putting internal pipelines in a Multi-Region (`US`) costs ~30% more per GB *and* can trigger cross-region read transfer fees!

---

## Level 2: Performance Features

![Sketch: High-Performance GCS — Hierarchical Namespace (HNS) & Anywhere Cache](./app/sketches/03-gcs-hns-anywhere-cache.svg)

1. **Anywhere Cache (Zonal SSD Read Cache for AI & Analytics):**
   - When 100 GCE/GKE/Vertex AI GPU/TPU nodes read the same 2 TB training dataset repeatedly, hitting central storage creates latency and multi-region egress fees.
   - **Anywhere Cache** deploys a zonal **NVMe SSD cache** right beside your compute nodes — slashing read latency up to 70% and eliminating repeated remote read fees!
2. **Parallel Composite Uploads (`gcloud storage cp`):**
   - Automatically splits large files (e.g., 100 GB LLM checkpoints) into chunks, uploads them in parallel, and merges them server-side into a single object.
3. **Cloud Storage FUSE (`gcsfuse`):**
   - Mounts a GCS bucket as a Linux directory (`/mnt/gcs-data`) inside Compute Engine, GKE Pods (via CSI driver), or Vertex AI training jobs so legacy Python/PyTorch scripts using standard file paths work without rewriting code! *(Note: not a strict POSIX DB filesystem — avoid for databases or heavy random writes.)*

---

## Level 2: Security, Governance & Signed URLs

![Sketch: GCS Security Guardrails & Direct Browser Signed URLs](./app/sketches/03-gcs-security-and-signed-urls.svg)

1. **Uniform Bucket-Level Access (UBLA) — ALWAYS Enable:**
   - Legacy GCS allowed messy per-object ACLs. UBLA disables ACLs and enforces **100% IAM-based access**, making security audits clean and predictable.
2. **Public Access Prevention (PAP):**
   - Enforced by default on modern buckets so nobody can accidentally grant `allUsers` public access to customer PII.
3. **Signed URLs (Temporary VIP Pass):**
   - Let a user's browser upload a 500 MB video directly to a private GCS bucket (or download a private invoice) for 15 minutes **without needing a Google account or proxying through your GCE/GKE servers!**
4. **Object Versioning:**
   - Preserves previous object generations on overwrite/delete (protects against accidental `rm` or ransomware).
5. **Soft Delete (Default Safety Net!):**
   - Enabled by default (7 days, configurable up to 90 days): deleted objects enter a hidden recovery bin so accidental `gcloud storage rm -r` commands can be undone! *(Warning: Soft-deleted objects keep billing until the retention window expires — set `--soft-delete-duration=0` on high-churn temp buckets!)*
6. **Bucket Lock & Object Retention (WORM — Write Once, Read Many):**
   - Permanently locks a retention policy (e.g., "cannot delete for 7 years") for SEC/HIPAA/FINRA compliance — **even Project Owners and Google Support cannot delete objects early once locked!**
7. **Encryption Options:**
   - **GMEK** (default Google-managed AES-256) → **CMEK** (your Cloud KMS keys — revocable/rotatable) → **CSEK** (you pass a raw AES-256 key on every API request; Google never stores it).

---

## Level 3 (Expert): Lifecycle Rules, Transfer Service & Cost Gotchas

### Automated Lifecycle Management (JSON Policy Example)
Automatically downgrade aging logs and purge stale noncurrent versions:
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
- **< 10 TB:** `gcloud storage cp` / `rsync` (parallel CLI replacing legacy `gsutil`).
- **10 TB – Petabytes (from AWS S3, Azure Blob, HTTP, or On-Prem):** **Storage Transfer Service (STS)** — serverless managed transfer with scheduling, bandwidth throttling, and checksum verification.
- **Slow/No Internet (100 TB+ on-prem):** **Transfer Appliance** — ruggedized encrypted hardware shipped from Google, loaded locally, and shipped back.

### Top 4 GCS Cost Traps
1. **Millions of Tiny Operations:** Writing/listing 100 million 1 KB JSON files triggers **Class A** fees (`~$0.05` per 10,000 ops = `$500` just to write them!). Batch tiny files into Parquet/TFRecord/tar shards!
2. **Forgotten Soft Delete / Noncurrent Versions:** Deleting 50 TB of scratch files with Soft Delete or Versioning enabled still bills you for 50 TB until retention expires!
3. **Internet Egress:** Serving 50 TB directly from GCS to internet users costs ~\$0.12/GB (~\$6,000) unless fronted by **Cloud CDN**!
4. **Colder Class + Frequent Reads:** Storing frequently read data in `Archive` saves `$0.0188/GB/mo`, then costs `$0.05/GB` *every single time you read it*!

---

## Level 3 (Expert): Essential `gcloud storage` Commands

> **Modern Note:** Always prefer `gcloud storage` over legacy `gsutil` — it uses faster parallel transfers and unified `gcloud` authentication.

```bash
# 1. Create a secure, regional, HNS-enabled bucket with UBLA & Soft Delete
gcloud storage buckets create gs://acme-ml-lake-us-central1 \
  --location=us-central1 \
  --default-storage-class=STANDARD \
  --uniform-bucket-level-access \
  --enable-hierarchical-namespace \
  --soft-delete-duration=7d

# 2. Fast parallel upload & mirror sync
gcloud storage cp -r ./dataset/ gs://acme-ml-lake-us-central1/raw/
gcloud storage rsync ./local-dir gs://acme-ml-lake-us-central1/mirror/ --delete-unmatched-destination-objects

# 3. Generate a 15-minute Signed URL via Service Account impersonation
gcloud storage sign-url gs://acme-ml-lake-us-central1/report.pdf \
  --duration=15m \
  --impersonate-service-account=signer@my-project.iam.gserviceaccount.com

# 4. Apply a lifecycle policy JSON
gcloud storage buckets update gs://acme-ml-lake-us-central1 --lifecycle-file=lifecycle.json

# 5. Measure total bucket/prefix size
gcloud storage du -s --readable-sizes gs://acme-ml-lake-us-central1/
```

---

## Level 4: Storage Decision Matrix & Self-Check

| Need | Best Storage Choice |
| :--- | :--- |
| VM boot disk or stateful DB block device (GCE / GKE `StatefulSet`) | **Hyperdisk Balanced / Extreme** |
| Shared POSIX NFS filesystem across VMs or GKE Pods (`ReadWriteMany`) | **Cloud Filestore** |
| Data lake, images, videos, backups, BigQuery loads, Vertex AI weights | **Cloud Storage (`GCS`)** |
| Unpredictable access frequency on medium/large objects | **GCS with Autoclass** |
| ML training on 10M+ files with fast folder renames & GPU caching | **GCS with HNS + Anywhere Cache** |

### Quick Self-Check
1. **Your team deletes 20 TB of temporary Parquet files from a bucket, yet your storage bill stays unchanged for 7 days. Why?**
   - *Answer:* **Soft Delete** (7-day default) or **Object Versioning** retained the deleted objects in recoverable storage, which still bills until purged.
2. **You upload 10 TB to `Archive` class, and 5 days later overwrite all 10 TB. What happens to your bill?**
   - *Answer:* You trigger the **365-day early deletion charge** on the original 10 TB (paying for the remaining 360 days) *plus* start billing on the new 10 TB!
3. **Why use `gcloud storage` instead of `gsutil`?**
   - *Answer:* `gcloud storage` uses a modern parallel transfer architecture that is dramatically faster and shares standard `gcloud` CLI flags/auth.

[← Previous: Kubernetes & GKE](./02-kubernetes-gke.md) | [Back to Roadmap](./README.md) | [Next: BigQuery →](./04-bigquery.md)
