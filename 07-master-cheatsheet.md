# 07 — Google Cloud 5-Pillar Master Cheatsheet

> **How to use this file:** Bookmark this one-page visual reference for daily engineering across **Compute Engine, Kubernetes (GKE), Cloud Storage, BigQuery, and Vertex AI**.

[← Previous: 5-Pillar Architecture & Cost Comparison](./06-architecture-and-cost-comparison.md) | [Back to Roadmap](./README.md) | [Next: Hands-On Labs & Case Studies →](./08-hands-on-labs-and-scenarios.md)

---

## 1. "Which of the 5 GCP Pillars Do I Pick?" (Master Decision Tree)

![Sketch: The Complete 5-Pillar GCP Architecture — How Everything Connects](./app/sketches/06-five-pillar-reference-architecture.svg)

```mermaid
flowchart TD
    Start["Which of the 5 Pillars Do You Need?"] --> Compute["Run Applications / Compute"]
    Start --> Store["Store Data / Files"]
    Start --> Analytics["Analyze Massive Datasets"]
    Start --> AI["Build GenAI / ML / Agents"]

    Compute -->|Full OS, SAP HANA, custom kernel, Hyperdisk| GCE["1. Compute Engine (N4 / C4 / C4A / M4 / X4)"]
    Compute -->|Containers, microservices, autoscaling Pods| GKE["2. Kubernetes / GKE (Autopilot or Standard)"]

    Store -->|Images, videos, backups, data lakes, model weights| GCS["3. Cloud Storage (Standard -> Archive + HNS)"]
    Store -->|VM boot disk or stateful DB block device| HD["Hyperdisk (Balanced / Extreme / ML)"]

    Analytics -->|GB to Petabytes of SQL analytics & BI| BQ["4. BigQuery (Serverless OLAP + BigLake)"]

    AI -->|Call Gemini, Agents, RAG, or Custom GPU/TPU Training| VAI["5. Vertex AI (Gemini / Vector Search / MLOps)"]
```

---

## 2. Pillar 1 — Compute Engine (`v4`) & Hyperdisk Quick Matrix

> **Critical v4 Rules:** (1) `N4`/`C4`/`C4A`/`C4D`/`M4`/`X4` require **Hyperdisk** (no legacy `pd-*`). (2) **No automatic SUDs** on 4-series — use **Compute Flexible CUDs**, **Resource CUDs**, or **Spot VMs**.

| Series | Category | Silicon | RAM / Scale | Best For |
| :--- | :--- | :--- | :--- | :--- |
| **`E2`** | Budget | Intel / AMD (Gen 2) | 0.25–32 vCPUs | Dev/test & `e2-micro` Always-Free Tier |
| **`N4`** (`N4A`/`N4D`) | **General Purpose v4** | Intel Xeon / Axion / AMD | 2/4/8 GiB + Custom | Default production workhorse + Titanium |
| **`C4`** | **Compute-Opt v4** | 5th-Gen Intel Xeon | Up to 192 vCPU, 1.5 TB | Latency-sensitive APIs, DBs, gaming |
| **`C4A`** | **ARM Compute v4** | **Google Axion (Arm64)** | 2/4/8 GiB/vCPU | **Best price/performance** for Arm containers |
| **`C4D`** | **AMD Compute v4** | 5th-Gen AMD EPYC Turin | ~3.875 GiB/vCPU | Multi-threaded apps, CPU inference |
| **`M4` / `X4`** | **Memory v4** | Enterprise scale-up | **248 GB – 32 TB RAM** | Redis Enterprise, SAP HANA |
| **`H4D`** | **HPC v4** | AMD Turin + Cloud RDMA | ~200G low-latency | MPI clusters, CFD, weather, genomics |
| **`A4` / `A4X`** | **AI GPU v4** | **NVIDIA Blackwell B200** | 8× B200, NVLink 5 | Frontier CUDA LLM training/serving |
| **`TPU v4/v5e/v6e/7x`** | **AI ASIC** | Google Systolic MXU | Up to 9,216 chips | JAX / PyTorch-XLA Transformer Pods |

---

## 3. Pillar 2 — Kubernetes (`GKE`) Quick Card

| Concept | Rule / Best Practice |
| :--- | :--- |
| **Autopilot vs Standard** | Default to **Autopilot** (pay per Pod `requests`, zero node ops, 1 cluster free of \$0.10/hr fee). Pick **Standard** for `A4`/TPU slices, custom sysctls, or DaemonSets. |
| **Control Plane vs Nodes** | Google manages `apiserver`, `etcd`, `scheduler`, controllers. Worker nodes run `kubelet`, `containerd`, **Dataplane V2 (eBPF)**. |
| **Traffic Flow** | **Gateway API / Ingress** (Container-Native NEG) → **`Service` (`ClusterIP`)** → **Ready Pods** (check `readinessProbe` + `livenessProbe`). |
| **Autoscaling** | **HPA** (scales Pod count) + **VPA** (`Off` mode for sizing hints) + **Cluster Autoscaler / NAP** (adds GCE VM nodes). |
| **Storage & Security** | Use **Workload Identity Federation** (never JSON keys!), `--enable-private-nodes`, and **`gcsfuse` CSI + Anywhere Cache** for AI models. |

---

## 4. Pillar 3 — Cloud Storage (`GCS`) Quick Matrix

| Class | CLI Name | US Regional Price* | Min Duration | Retrieval Fee | Rule of Thumb |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Standard** | `STANDARD` | ~\$0.020 / GB/mo | 0 days | \$0 | Accessed > 1×/month |
| **Nearline** | `NEARLINE` | ~\$0.010 / GB/mo | 30 days | ~\$0.01 / GB | Accessed ~1×/month |
| **Coldline** | `COLDLINE` | ~\$0.004 / GB/mo | 90 days | ~\$0.02 / GB | Accessed ~1×/quarter |
| **Archive** | `ARCHIVE` | ~\$0.0012 / GB/mo | 365 days | ~\$0.05 / GB | Accessed < 1×/year (still ms latency!) |
| **Autoclass** | `--enable-autoclass` | Auto-tiered + mgmt fee | None on reads! | \$0 on promotion! | Unpredictable access patterns |

**Defaults:** Always enable **UBLA**, **Public Access Prevention**, **HNS** at creation for AI/data lakes, **Anywhere Cache** for multi-GPU training, and set `--soft-delete-duration=0` on scratch buckets.

---

## 5. Pillar 4 — BigQuery Golden Rules & Pricing Card

- **On-Demand Compute:** **\$6.25 / TiB scanned** (**1 TiB/mo FREE**).
- **Editions Compute:** Standard **\$0.04**, Enterprise **\$0.06**, Enterprise Plus **\$0.10** per **slot-hour**.
- **Storage:** **10 GiB/mo FREE**. Untouched partitions automatically drop ~50% after **90 days**. Switch datasets with >2× compression to **Physical Billing** (`--storage_billing_model=PHYSICAL`).
- **Top 8 Golden Rules:** (1) Never `SELECT *` (`LIMIT` doesn't cut cost!), (2) Always `--dry_run` + `--maximum_bytes_billed`, (3) Partition by `DATE` + `require_partition_filter = TRUE`, (4) `CLUSTER BY` up to 4 columns, (5) Use `ARRAY<STRUCT>` instead of giant JOINs, (6) Free batch loads via `bq load` (Storage Write API 2 TB/mo free), (7) Use **Time Travel** (`FOR SYSTEM_TIME AS OF`) within 7 days, (8) Query GCS Parquet/Iceberg in-place via **BigLake**.

---

## 6. Pillar 5 — Vertex AI Quick Card

| Need | Tool | Cost Tip |
| :--- | :--- | :--- |
| Fast multimodal LLM | `gemini-2.5-flash` (`google-genai`) | Use **Context Caching** for repeated prefixes; **Batch API** for 50% off async |
| Complex reasoning | `gemini-2.5-pro` | Route easy queries to Flash, hard queries to Pro |
| Small RAG (<100K docs) | **BigQuery `VECTOR_SEARCH`** or **Vertex AI Search** | Avoids 24/7 idle Vector Search node bills |
| Massive RAG (millions+ docs) | **Vertex AI Vector Search** (ScaNN) | Monitor idle serving node-hours |
| Multi-step AI Agent | **Vertex AI Agent Engine** | Sessions, memory bank, tool execution |
| Custom GPU/TPU Training | **Custom Training + Spot VMs + GCS Checkpoints** | 60–70% cheaper; enable **Idle Shutdown** on Workbench! |

---

## 7. Essential 5-Pillar CLI Cheatsheet

```bash
# === 1. COMPUTE ENGINE ===
gcloud compute instances create vm1 --zone=us-central1-a --machine-type=n4-standard-4 \
  --create-disk=auto-delete=yes,boot=yes,type=hyperdisk-balanced,size=30 --no-address --shielded-secure-boot
gcloud compute ssh vm1 --zone=us-central1-a --tunnel-through-iap

# === 2. KUBERNETES (GKE) ===
gcloud container clusters create-auto prod-k8s --region=us-central1 --enable-private-nodes
gcloud container clusters get-credentials prod-k8s --region=us-central1
kubectl get pods -A && kubectl logs deploy/api-server --tail=100

# === 3. CLOUD STORAGE ===
gcloud storage buckets create gs://my-lake-123 --location=us-central1 --uniform-bucket-level-access --enable-hierarchical-namespace
gcloud storage cp -r ./data gs://my-lake-123/raw/
gcloud storage du -s --readable-sizes gs://my-lake-123/

# === 4. BIGQUERY ===
bq mk --dataset --location=US my_project:my_dataset
bq load --source_format=PARQUET my_project:my_dataset.events gs://my-lake-123/events/*.parquet
bq query --use_legacy_sql=false --dry_run 'SELECT COUNT(*) FROM `my_project.my_dataset.events`'
bq update --storage_billing_model=PHYSICAL my_project:my_dataset
```

---

## 8. Always-Free Tier Snapshot (Verify in GCP Billing Docs)

| Pillar | Monthly Free Tier Allowance |
| :--- | :--- |
| **Compute Engine** | 1× `e2-micro` VM (`us-west1`, `us-central1`, `us-east1`), 30 GB `pd-standard`, 1 GB outbound US egress |
| **Kubernetes (GKE)** | 1 Autopilot OR 1 Zonal Standard cluster management fee waived (~\$73/mo value; worker Pod/VM usage bills normally) |
| **Cloud Storage** | 5 GB-months Standard (US regions), 5,000 Class A ops, 50,000 Class B ops, 100 GB North America egress |
| **BigQuery** | **1 TiB/month** On-Demand SQL query processing + **10 GiB/month** active storage + 2 TB Storage Write API |

[← Previous: 5-Pillar Architecture & Cost Comparison](./06-architecture-and-cost-comparison.md) | [Back to Roadmap](./README.md) | [Next: Hands-On Labs & Case Studies →](./08-hands-on-labs-and-scenarios.md)
