# 07 — Google Cloud Master Cheatsheet

> **How to use this file:** Bookmark this for daily engineering, architecture reviews, and certification/interview prep. Everything across Foundations, Compute Engine (`v4` machines), Cloud Storage, BigQuery, Vertex AI, and Cost Optimization distilled onto one reference sheet.

[← Previous: Cloud & Cost Comparison](./06-cloud-and-cost-comparison.md) | [Back to Roadmap](./README.md) | [Next: Hands-On Labs & Scenarios →](./08-hands-on-labs-and-scenarios.md)

---

## 1. "Which GCP Service Do I Pick?" (Master Decision Tree)

```mermaid
flowchart TD
    Start["What are you building?"] --> Compute["Run Code / Apps"]
    Start --> Store["Store Files / Data"]
    Start --> Analytics["Analyze Data (SQL)"]
    Start --> AI["AI / ML / Agents"]

    Compute -->|Stateless API / Webhook / Container| CR["Cloud Run (Serverless, 0-to-N)"]
    Compute -->|Need full OS, SAP, custom kernel, Hyperdisk| GCE["Compute Engine (N4 / C4 / C4A / M4 / X4)"]
    Compute -->|Complex multi-service K8s orchestration| GKE["GKE Autopilot / Standard"]

    Store -->|Images, videos, backups, data lake, Parquet| GCS["Cloud Storage (Object)"]
    Store -->|VM boot disk or high-IOPS DB block device| HD["Hyperdisk (Block)"]
    Store -->|Shared POSIX NFS mount across VMs/Pods| FS["Cloud Filestore (File)"]

    Analytics -->|Transactions / high-QPS row updates| OLTP["Cloud SQL (Postgres/MySQL) or Spanner"]
    Analytics -->|GB to Petabyte analytics SQL| BQ["BigQuery (Serverless OLAP)"]

    AI -->|Call LLM / Multimodal / Embeddings| Gemini["Vertex AI Gemini / Model Garden MaaS"]
    AI -->|Q&A over private company docs| RAG["Vertex AI Search or Vector Search"]
    AI -->|Custom PyTorch / JAX training| Train["Vertex AI Custom Training + Spot GPUs/TPUs"]
```

---

## 2. Compute Engine & v4 (4-Series) Machine Quick Matrix

> **Critical v4 Rules:** (1) `N4`/`C4`/`C4A`/`C4D`/`M4`/`X4` require **Hyperdisk** (no legacy `pd-*`). (2) **No automatic SUDs** on 4-series — use **Compute Flexible CUDs**, **Resource CUDs**, or **Spot VMs**.

| Series | Category | Silicon | RAM / vCPU (or Range) | Key Feature / Best For |
| :--- | :--- | :--- | :--- | :--- |
| **`E2`** | Budget Shared/Dedicated | Intel / AMD (Gen 2) | 0.25–32 vCPUs | Cheapest dev/test & `e2-micro` Free Tier |
| **`N4`** (`N4A`/`N4D`) | **General Purpose v4** | 5th Gen Intel Xeon / Axion / AMD | 2 / 4 / 8 GiB + Custom | Default production workhorse + Titanium |
| **`C4`** | **Compute-Opt v4 (Intel)** | 5th Gen Intel Xeon | Up to 192 vCPU, 1.5 TB RAM | Latency-sensitive APIs, RDBMS, gaming |
| **`C4A`** | **Compute-Opt v4 (ARM)** | **Google Axion** (Arm64) | 2 / 4 / 8 GiB/vCPU | Best price-performance for Arm containers! |
| **`C4D`** | **Compute-Opt v4 (AMD)** | 5th Gen AMD EPYC (Turin) | ~3.875 GiB/vCPU | High-density web, databases, CPU inference |
| **`M4`** | **Memory-Opt v4** | High-density Intel | 248 GiB – **6 TB** RAM | Large in-memory DBs, mid-to-large SAP |
| **`X4`** | **Ultra Memory v4** | Enterprise scale-up | **6 TB – 32 TB** RAM | Giant SAP HANA, hyper-scale in-memory |
| **`H4D`** | **HPC v4** | AMD Turin + Cloud RDMA | High mem bandwidth | MPI clusters, CFD, weather, genomics |
| **`A4` / `A4X`** | **AI GPU v4** | **NVIDIA Blackwell B200** | 8× B200, NVLink 5 | Frontier LLM training & inference |
| **`TPU v4/v5e/v6e/7x`** | **AI ASIC (Not CPU VM)** | Google Tensor Processing Unit | 32–192 GiB HBM/chip | JAX / PyTorch-XLA Transformer Pods |

### Hyperdisk Quick Picker
- `hyperdisk-balanced` → Default boot disks & general DBs (independent IOPS + MB/s knobs).
- `hyperdisk-extreme` → Massive IOPS per disk (Oracle / SQL Server / SAP).
- `hyperdisk-throughput` → High sequential MB/s (Kafka, analytics scratch).
- `hyperdisk-ml` → Read-only-many high-throughput AI training data/weights.

---

## 3. Cloud Storage (GCS) Quick Matrix

| Class | CLI Name | US Regional Price* | Min Duration | Retrieval Fee | Rule of Thumb |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Standard** | `STANDARD` | ~\$0.020 / GB/mo | 0 days | \$0 | Accessed > 1×/month |
| **Nearline** | `NEARLINE` | ~\$0.010 / GB/mo | 30 days | ~\$0.01 / GB | Accessed ~1×/month |
| **Coldline** | `COLDLINE` | ~\$0.004 / GB/mo | 90 days | ~\$0.02 / GB | Accessed ~1×/quarter |
| **Archive** | `ARCHIVE` | ~\$0.0012 / GB/mo | 365 days | ~\$0.05 / GB | Accessed < 1×/year (still ms latency!) |
| **Autoclass** | `--enable-autoclass` | Auto-tiered + small mgmt fee | None on reads! | \$0 on promotion! | Unpredictable access patterns |

**GCS Production Security Defaults:**
- Enable **Uniform Bucket-Level Access (UBLA)** + **Public Access Prevention (PAP)**.
- Enable **Hierarchical Namespace (HNS)** at bucket creation for AI/Spark/Data Lakes.
- Enable **Anywhere Cache** when 10+ GPU/TPU VMs repeatedly read the same bucket.
- Disable or shorten **Soft Delete** (`--soft-delete-duration=0`) on high-churn scratch buckets.

---

## 4. BigQuery Golden Rules & Pricing Card

### Pricing Quick Card (US Baseline)
- **On-Demand Compute:** **\$6.25 / TiB scanned** (First **1 TiB/month FREE**).
- **Editions Compute:** Standard **\$0.04**, Enterprise **\$0.06**, Enterprise Plus **\$0.10** per **slot-hour**.
- **Storage:** First **10 GiB FREE**. Automatically drops ~50% after **90 days untouched** (per partition!).
- **Logical vs Physical Storage:** If dataset compression ratio > 2× (check `INFORMATION_SCHEMA.TABLE_STORAGE`), switch to **Physical** billing!

### Top 12 BigQuery Cost & Speed Rules
1. Never `SELECT *` on On-Demand — list exact columns.
2. `LIMIT` does **not** reduce bytes scanned or cost. Use Table Preview instead.
3. Always `bq query --dry_run` or set `--maximum_bytes_billed`.
4. Partition large tables by `DATE`/`TIMESTAMP` and set `require_partition_filter = TRUE`.
5. Cluster up to 4 high-cardinality columns (`CLUSTER BY tenant_id, user_id`).
6. Filter directly on partition columns (`date >= '2026-01-01'`), avoid wrapping in functions.
7. Denormalize 1-to-many relationships using `ARRAY<STRUCT<...>>` to eliminate giant `JOIN` shuffles.
8. Use `APPROX_COUNT_DISTINCT()` instead of `COUNT(DISTINCT)` at billion-row scale.
9. Batch loads from GCS (`bq load`) are **FREE**; use `Storage Write API` (2 TB/mo free) for streaming.
10. Use **Materialized Views** with Smart Tuning for repeated dashboard aggregations.
11. Use **Time Travel** (`FOR SYSTEM_TIME AS OF ...`) within 7 days to undo accidental deletes.
12. Use **BigLake** to query Iceberg/Parquet in GCS/S3 without duplicating data.

---

## 5. Vertex AI Quick Card

| Need | Tool | Cost Tip |
| :--- | :--- | :--- |
| Fast multimodal LLM | `gemini-2.5-flash` (or latest Flash) | Use **Context Caching** for repeated prompts; **Batch API** for 50% off async |
| Complex reasoning | `gemini-2.5-pro` (or latest Pro) | Route easy queries to Flash, hard queries to Pro |
| Structured JSON | `response_schema` (Pydantic) | Eliminates retry loops & regex parsing failures |
| Small RAG (<100K docs) | BigQuery `VECTOR_SEARCH` or Cloud SQL `pgvector` | Avoids 24/7 idle Vector Search node fees |
| Large RAG (millions+ docs) | **Vertex AI Vector Search** or **Vertex AI Search** | Monitor idle endpoint node-hours |
| Multi-step AI Agent | **Vertex AI Agent Engine** | Billed per vCPU/GiB-hr runtime + LLM tokens |
| Custom Model Training | **Custom Training + Spot VMs** | Save checkpoints to GCS to survive preemptions (60–70% cheaper) |
| Notebooks | **Workbench / Colab Enterprise** | Always configure **Auto-Idle Shutdown** (e.g., 60m) |

---

## 6. Essential CLI Cheatsheet (`gcloud`, `gcloud storage`, `bq`)

```bash
# === AUTH & PROJECT SETUP ===
gcloud auth login                                  # Interactive user login
gcloud auth application-default login              # Local ADC for Python/Terraform SDKs
gcloud config set project MY_PROJECT_ID            # Set active project
gcloud services enable compute.googleapis.com \
  storage.googleapis.com bigquery.googleapis.com \
  aiplatform.googleapis.com                        # Enable core APIs

# === COMPUTE ENGINE ===
gcloud compute machine-types list --filter="zone:us-central1-a AND name~'^n4-'"
gcloud compute instances create vm1 --zone=us-central1-a --machine-type=n4-standard-4 \
  --create-disk=auto-delete=yes,boot=yes,type=hyperdisk-balanced,size=30 --no-address
gcloud compute ssh vm1 --zone=us-central1-a --tunnel-through-iap
gcloud compute instances stop vm1 --zone=us-central1-a
gcloud compute instances delete vm1 --zone=us-central1-a

# === CLOUD STORAGE ===
gcloud storage buckets create gs://my-bucket-123 --location=us-central1 --uniform-bucket-level-access
gcloud storage cp -r ./data gs://my-bucket-123/raw/
gcloud storage rsync ./data gs://my-bucket-123/raw/ --delete-unmatched-destination-objects
gcloud storage du -s --readable-sizes gs://my-bucket-123/
gcloud storage rm -r gs://my-bucket-123

# === BIGQUERY ===
bq mk --dataset --location=US my_project:my_dataset
bq load --source_format=PARQUET my_project:my_dataset.events gs://my-bucket-123/events/*.parquet
bq query --use_legacy_sql=false --dry_run 'SELECT COUNT(*) FROM `my_project.my_dataset.events`'
bq query --use_legacy_sql=false --maximum_bytes_billed=1000000000 'SELECT ...'
bq update --storage_billing_model=PHYSICAL my_project:my_dataset
```

---

## 7. Always-Free Tier & Limits Snapshot (Verify in Billing Docs)

| Service | Always-Free Monthly Allowance (Subject to GCP Terms) |
| :--- | :--- |
| **Compute Engine** | 1× `e2-micro` VM (`us-west1`, `us-central1`, `us-east1`), 30 GB `pd-standard`, 1 GB outbound US egress (excludes China/Australia) |
| **Cloud Storage** | 5 GB-months Standard (`us-east1`, `us-west1`, `us-central1`), 5,000 Class A ops, 50,000 Class B ops, 100 GB network egress (North America) |
| **BigQuery** | **1 TiB/month** query processing + **10 GiB/month** active storage |
| **Cloud Run** | 2 million requests, 360,000 GiB-seconds memory, 180,000 vCPU-seconds |

[← Previous: Cloud & Cost Comparison](./06-cloud-and-cost-comparison.md) | [Back to Roadmap](./README.md) | [Next: Hands-On Labs & Scenarios →](./08-hands-on-labs-and-scenarios.md)
