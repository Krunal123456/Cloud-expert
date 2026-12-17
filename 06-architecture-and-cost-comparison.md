# 06 — 5-Pillar Architecture & Multi-Cloud Cost Comparison (Noob to Expert)

> **Goal of this module:** See exactly how **Compute Engine, Kubernetes (GKE), Cloud Storage, BigQuery, and Vertex AI** connect in real production architectures, compare all 5 pillars honestly against **AWS** and **Azure**, and walk through **5 worked TCO cost math scenarios** plus the 7 hidden cloud cost traps.

[← Previous: Vertex AI](./05-vertex-ai.md) | [Back to Roadmap](./README.md) | [Next: Master Cheatsheet →](./07-master-cheatsheet.md)

---

## Table of Contents
1. [The 5-Pillar Reference Architecture (How Everything Connects)](#the-5-pillar-reference-architecture)
2. [The Multi-Cloud Rosetta Stone (5 Pillars: GCP ↔ AWS ↔ Azure)](#the-multi-cloud-rosetta-stone)
3. [Comparison 1: Compute VMs (Compute Engine vs EC2 vs Azure VMs)](#comparison-1-compute-vms)
4. [Comparison 2: Kubernetes (GKE vs EKS vs AKS)](#comparison-2-kubernetes)
5. [Comparison 3: Object Storage (Cloud Storage vs S3 vs Azure Blob vs R2)](#comparison-3-object-storage)
6. [Comparison 4: Data Warehouse (BigQuery vs Redshift vs Fabric vs Snowflake)](#comparison-4-data-warehouse)
7. [Comparison 5: AI/ML Platform (Vertex AI vs Bedrock/SageMaker vs Azure AI)](#comparison-5-aiml-platform)
8. [Worked TCO Cost Scenarios (Step-by-Step Math)](#worked-tco-cost-scenarios)
9. [The 7 Hidden Cost Traps Across All Clouds](#the-7-hidden-cost-traps-across-all-clouds)

---

## The 5-Pillar Reference Architecture

![Sketch: The Complete 5-Pillar GCP Architecture — How Everything Connects](./app/sketches/06-five-pillar-reference-architecture.svg)

### How the 5 Pillars Work Together in Real Systems
- **Compute Engine (`N4`, `C4`, `C4A`, `M4`, `X4`)** runs custom VMs, stateful systems, SAP HANA, and private worker fleets with **Hyperdisk** + **IAP**.
- **Kubernetes (`GKE Autopilot / Standard`)** orchestrates containerized APIs, microservices, and GPU inference pods, reading models/data via **`gcsfuse` CSI** and authenticating via **Workload Identity**.
- **Cloud Storage (`GCS`)** acts as the central exabyte-scale data lake holding uploads (via **Signed URLs**), Parquet files, backups, and AI checkpoints (**HNS + Anywhere Cache**).
- **BigQuery** runs zero-ops SQL analytics over loaded tables (`bq load` free) or directly over GCS Parquet/Iceberg (**BigLake**), and feeds clean features into ML.
- **Vertex AI** powers serverless **Gemini** APIs, **RAG/Vector Search**, **Agent Engine**, **Feature Store**, and **Spot GPU/TPU** custom training straight from GCS and BigQuery!

---

## The Multi-Cloud Rosetta Stone

| Pillar | **Google Cloud (GCP)** | **Amazon Web Services (AWS)** | **Microsoft Azure** |
| :--- | :--- | :--- | :--- |
| **1. Virtual Machines** | **Compute Engine (`N4`, `C4`, `C4A`)** + **Hyperdisk** | **EC2 (`M7i`, `C7i`, `Graviton`)** + **EBS (`gp3`, `io2`)** | **Azure VMs (`Dsv5`, `Cobalt`)** + **Managed Disks** |
| **2. Kubernetes** | **GKE (Autopilot / Standard)** | **EKS (Managed / Fargate / Auto Mode)** | **AKS** |
| **3. Object Storage** | **Cloud Storage (`GCS`)** | **Amazon S3** | **Azure Blob Storage** |
| **4. Data Warehouse** | **BigQuery** | **Amazon Redshift** | **Microsoft Fabric / Synapse** |
| **5. AI / ML Platform** | **Vertex AI** (Gemini, Vector Search, Agents, TPUs) | **Amazon Bedrock + SageMaker** | **Azure AI Foundry (OpenAI) + Azure ML** |

---

## Comparison 1: Compute VMs

| Dimension | **GCP Compute Engine** | **AWS EC2** | **Azure VMs** |
| :--- | :--- | :--- | :--- |
| **Modern 8-vCPU / 32GB** | `n4-standard-8` (~\$0.36–\$0.39/hr US) | `m7i.2xlarge` (~\$0.403/hr US-East) | `D8s v5` (~\$0.384/hr East US) |
| **Custom ARM Silicon** | **Google Axion (`C4A`)** | **AWS Graviton4** | **Azure Cobalt 100** |
| **Live Migration** | **Yes (Default!)** — zero-reboot maintenance | **Limited** (reboots common on maintenance) | **Partial** |
| **Custom CPU/RAM Shapes** | **Yes** (`n4-custom-...`) | **No** (fixed t-shirt sizes) | **No** (fixed t-shirt sizes) |
| **Spot Pricing** | **Flat predictable 60–91% off** | Dynamic auction-like Spot prices | Spot with max-price eviction |

---

## Comparison 2: Kubernetes

| Feature | **GCP GKE** | **AWS EKS** | **Azure AKS** |
| :--- | :--- | :--- | :--- |
| **Control Plane Fee** | **\$0.10/hr**, **1st Autopilot OR Zonal cluster FREE** (saves ~\$73/mo!) | **\$0.10/hr per cluster** (no free tier) | Free control plane tier (no SLA) / \$0.10/hr Uptime SLA |
| **Serverless Pod Mode** | **GKE Autopilot** (per-Pod CPU/RAM billing, CIS hardened, full K8s API) | **EKS on Fargate** (no DaemonSets/GPUs) / **EKS Auto Mode** | **AKS Automatic** / Virtual Nodes |
| **Networking** | **VPC-Native Alias IPs + Dataplane V2 (eBPF) + Native NEGs** | AWS VPC CNI (consumes subnet ENI IPs fast) | Azure CNI Overlay / Cilium |
| **GPU / AI Maturity** | **Best-in-class** (A4 B200, Cloud TPU slices, `gcsfuse` CSI + Anywhere Cache) | Strong GPU node support (Trainium/NVIDIA) | Strong NVIDIA GPU support |

---

## Comparison 3: Object Storage

| Feature | **GCP Cloud Storage** | **AWS S3** | **Azure Blob** | **Cloudflare R2** *(Specialist)* |
| :--- | :--- | :--- | :--- | :--- |
| **Hot Tier (US)** | **~\$0.020/GB** (Regional Standard) | **~\$0.023/GB** | **~\$0.018–\$0.024/GB** | **\$0.015/GB** |
| **Coldest Archive** | **Archive** (~\$0.0012/GB, 365d, **ms access!**) | **Glacier Deep Archive** (~\$0.00099/GB, 180d, **12–48h restore!**) | **Archive** (~\$0.00099/GB, 180d, **hours restore!**) | Single tier |
| **Auto-Tiering** | **Autoclass** (free read promotion) | **S3 Intelligent-Tiering** | Smart Tier / Lifecycle | N/A |
| **Internet Egress** | **~\$0.08–\$0.12/GB** | **~\$0.09/GB** (100 GB free) | **~\$0.087/GB** (100 GB free) | **\$0 (Zero egress)** |

---

## Comparison 4: Data Warehouse

| Feature | **GCP BigQuery** | **AWS Redshift** | **Microsoft Fabric** | **Snowflake** *(Multi-Cloud)* |
| :--- | :--- | :--- | :--- | :--- |
| **Architecture** | **100% Serverless** (Dremel + Colossus) | Provisioned RA3 or Serverless (RPUs) | Capacity SKUs (F-SKUs) | Virtual Warehouses (XS → 6XL) |
| **Idle Compute Cost** | **\$0** (On-Demand / Autoscaling Editions) | \$0 Serverless after timeout; 24/7 on RA3 | Billed 24/7 unless paused | **\$0** when auto-suspended |
| **Built-in SQL AI** | **BQML + Gemini (`ML.GENERATE_TEXT`)** | Redshift ML | Fabric Data Science | Snowflake Cortex AI |

---

## Comparison 5: AI/ML Platform

| Feature | **GCP Vertex AI** | **AWS Bedrock + SageMaker** | **Azure AI Foundry + ML** |
| :--- | :--- | :--- | :--- |
| **Flagship Exclusive Models** | **Gemini** (1M–2M context, multimodal), Imagen, Veo | Broad **Bedrock** catalog (Claude, Nova, Llama) | Exclusive enterprise **OpenAI** (GPT, o-series) |
| **Custom Silicon** | **Google TPUs** (v5e, Trillium, Ironwood) + NVIDIA B200 | AWS Trainium / Inferentia + NVIDIA | NVIDIA GPUs |
| **Platform Cohesion** | **Single unified platform** (GenAI + Agents + Vector + MLOps) | Split across **Bedrock** & **SageMaker** | Foundry + Azure ML |

---

## Worked TCO Cost Scenarios

> **Disclaimer:** Uses standard US benchmark rates (`us-central1`, `us-east-1`, `East US`). Verify live quotes in each cloud's calculator.

### Scenario A: Compute Engine Fleet (10 VMs × 8 vCPU / 32 GB, 730 hrs/mo + 1 TB SSD)
| Cost Line | **GCP (`n4-standard-8`)** | **AWS (`m7i.2xlarge`)** | **Azure (`D8s v5`)** |
| :--- | :--- | :--- | :--- |
| **On-Demand Compute** | `10 × 730 × $0.38` = **\$2,774.00** | `10 × 730 × $0.403` = **\$2,941.90** | `10 × 730 × $0.384` = **\$2,803.20** |
| **1-Year Commitment** | ~28% Flex CUD: **~\$1,997** (~37% Res: **\$1,748**) | ~37% Savings Plan: **~\$1,853** | ~38% 1-Yr RI: **~\$1,738** |
| **3-Year Commitment** | ~46% Flex CUD: **~\$1,498** (~55% Res: **\$1,248**) | ~58% Savings Plan: **~\$1,236** | ~60% 3-Yr RI: **~\$1,121** |
| **1 TB Block SSD** | Hyperdisk Balanced ~**\$90–\$110/mo** | EBS `gp3` = **\$80.00/mo** | Premium SSD `P10` ~**\$197/mo** |

### Scenario B: Kubernetes Microservices (32 vCPU / 128 GB Requested Across Pods, 730 hrs/mo)
Suppose your cluster runs 40 microservices needing **32 vCPUs + 128 GB RAM** of active Pod requests (with ~25% node slack on manual Standard/EKS clusters = 42.6 vCPU provisioned on nodes!):
- **GKE Autopilot:**
  - Control plane fee (1st Autopilot cluster): **\$0.00/mo**!
  - Pod vCPU (`32 × 730 × ~$0.0445`) + Pod RAM (`128 × 730 × ~$0.0049`) = ~\$1,039.52 + ~\$457.86 = **~\$1,497/mo** *(zero slack waste; drops further with Spot Pods / Flexible CUDs!)*.
- **GKE Standard (4× `n4-standard-16` or `c4a-standard-16` at ~75% utilization):**
  - Control plane fee (1st zonal free, regional \$73/mo): **\$0–\$73/mo**
  - Nodes: 4× `n4-standard-16` (`$0.76/hr × 4 × 730`) = **~\$2,219/mo** On-Demand (**~\$1,200/mo** with 3-yr Flex CUD or ~**\$750/mo** on `C4A` Spot).
- **AWS EKS (4× `m7i.4xlarge` nodes + control plane):**
  - Control plane fee: **\$73/mo** + 4× `m7i.4xlarge` (`$0.806/hr × 4 × 730`) = **~\$2,426/mo** On-Demand.

### Scenario C: Data Lake Storage + Egress (50 TB Hot + 50 TB Cold + 10 TB/mo Internet Download)
| Cost Line | **GCP Cloud Storage (`us-central1`)** | **AWS S3 (`us-east-1`)** | **Azure Blob (`East US`)** | **Cloudflare R2** |
| :--- | :--- | :--- | :--- | :--- |
| **50 TB Hot** | `50,000 × $0.020` = **\$1,000** | **\$1,150** | **\$900** | **\$750** |
| **50 TB Cold** | Coldline: **\$200** | Glacier IR: **\$200** | Cold: **\$180** | **\$750** |
| **10 TB Egress** | **\$1,200** *(lower w/ Cloud CDN)* | **\$891** | **\$861** | **\$0** |
| **Monthly Total** | **~\$2,400 / mo** | **~\$2,241 / mo** | **~\$1,941 / mo** | **\$1,500 / mo** |

### Scenario D: BigQuery Bursty vs Heavy Enterprise (50 TB Stored)
- **Bursty Startup (20 TiB/mo scanned, idle 20 hrs/day):**
  - **BigQuery On-Demand:** Storage (\$750) + Compute (`19 × $6.25` = \$118.75) = **~\$868.75/mo** (\$0 idle!).
  - **Redshift Serverless (32 RPUs × 120 hrs):** Compute (\$1,440) + Storage (\$1,200) = **~\$2,640/mo**.
- **Heavy Enterprise BI (500 TiB/mo scanned, 8 hrs/day):**
  - **BigQuery On-Demand Trap:** `499 × $6.25` = **\$3,118.75/mo** compute alone (+ \$750 storage = \$3,868.75).
  - **BigQuery Enterprise Edition (100 slots × 240 hrs @ \$0.06/slot-hr + Physical 4× compression):** Compute (**\$1,440**) + Physical Storage (**~\$375**) = **~\$1,815/mo** (vs Snowflake Medium **~\$4,030/mo**)!

### Scenario E: Vertex AI GenAI (100M Input + 20M Output Tokens/mo)
- **Vertex AI Gemini Flash (`$0.75` / `$3.75` per 1M):** `100 × $0.75 + 20 × $3.75` = **\$150/mo** (even lower with **Context Caching** or 50%-off **Batch Prediction**!).
- **Self-Hosted 70B GPU Node 24/7 (`730 hrs × ~$3.20/hr`):** **~\$2,336/mo** even with 10 users!

---

## The 7 Hidden Cost Traps Across All Clouds

1. **Cross-Zone Data Transfer:** Splitting GKE Pods / GCE VMs / databases across zones in one region adds **~\$0.01/GB** on chatty traffic (use GKE Topology Aware Routing!).
2. **NAT Gateway Processing Fees:** Pushing 50 TB through Cloud NAT / AWS NAT Gateway charges per GB — enable **Private Google Access** so GCE/GKE talk privately to GCS & BigQuery for free!
3. **Orphan Disks, Snapshots & Static IPs:** Deleting VMs or GKE PVCs with `Retain` policies leaves unattached Hyperdisks billing forever.
4. **Over-Requested Kubernetes Pods:** Setting `cpu: 2000m` when a Pod uses `150m` wastes 90% of GKE Autopilot or Standard capacity.
5. **Idle GPU / Vector Search Endpoints:** Dedicated Vertex AI Endpoints & Vector Search nodes bill 24/7 hourly even at 0 QPS.
6. **Unpartitioned `SELECT *` in BigQuery:** `SELECT * ... LIMIT 5` still scans every column across all rows (`$6.25/TiB`).
7. **Early Deletion in GCS Cold/Archive:** Deleting Archive objects on Day 10 bills the remaining 355 days.

[← Previous: Vertex AI](./05-vertex-ai.md) | [Back to Roadmap](./README.md) | [Next: Master Cheatsheet →](./07-master-cheatsheet.md)
