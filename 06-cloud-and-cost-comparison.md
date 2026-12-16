# 06 — Cross-Cloud Comparison & Worked Cost Analysis (GCP vs AWS vs Azure)

> **Goal of this module:** Speak fluent multi-cloud! Map GCP services to their exact AWS & Azure equivalents, compare architecture/features honestly (where GCP wins AND where AWS/Azure win), and walk through **4 concrete, math-verified TCO cost scenarios** plus hidden cloud cost traps.

[← Previous: Vertex AI Deep Dive](./05-vertex-ai-deep-dive.md) | [Back to Roadmap](./README.md) | [Next: Master Cheatsheet →](./07-master-cheatsheet.md)

---

## Table of Contents
1. [The Multi-Cloud Rosetta Stone (GCP ↔ AWS ↔ Azure)](#the-multi-cloud-rosetta-stone)
2. [Comparison 1: Compute VMs (Compute Engine vs EC2 vs Azure VMs)](#comparison-1-compute-vms)
3. [Comparison 2: Object Storage (Cloud Storage vs S3 vs Azure Blob vs R2)](#comparison-2-object-storage)
4. [Comparison 3: Data Warehouse (BigQuery vs Redshift vs Synapse/Fabric vs Snowflake)](#comparison-3-data-warehouse)
5. [Comparison 4: AI/ML Platform (Vertex AI vs Bedrock/SageMaker vs Azure AI)](#comparison-4-aiml-platform)
6. [Worked TCO Cost Scenarios (Step-by-Step Math)](#worked-tco-cost-scenarios-step-by-step-math)
7. [The 7 Hidden Cost Traps Across All Clouds](#the-7-hidden-cost-traps)

---

## The Multi-Cloud Rosetta Stone

| Category | **Google Cloud (GCP)** | **Amazon Web Services (AWS)** | **Microsoft Azure** |
| :--- | :--- | :--- | :--- |
| **Virtual Machines (IaaS)** | **Compute Engine (`N4`, `C4`, `C4A`)** | **EC2 (`M7i`, `C7i`, `Graviton`)** | **Azure VMs (`Dsv5`, `Fsv2`, `Cobalt`)** |
| **Block Storage** | **Hyperdisk / Persistent Disk** | **EBS (`gp3`, `io2`)** | **Azure Managed Disks** |
| **Serverless Containers** | **Cloud Run** | **AWS Fargate / App Runner** | **Azure Container Apps** |
| **Kubernetes** | **GKE (Standard / Autopilot)** | **EKS** | **AKS** |
| **Object Storage** | **Cloud Storage (GCS)** | **Amazon S3** | **Azure Blob Storage** |
| **Data Warehouse** | **BigQuery** | **Amazon Redshift** | **Azure Synapse / Microsoft Fabric** |
| **Managed AI / GenAI** | **Vertex AI (Gemini, Model Garden, Agent Engine)** | **Amazon Bedrock + SageMaker** | **Azure AI Foundry (OpenAI) + Azure ML** |
| **Networking** | **Global VPC** (Subnets are regional) | **Regional VPC** (Subnets are single-AZ!) | **Regional VNet** |
| **Identity** | **Cloud IAM + Service Accounts** | **AWS IAM + IAM Roles** | **Microsoft Entra ID + Managed Identity** |

---

## Comparison 1: Compute VMs

| Dimension | **GCP Compute Engine** | **AWS EC2** | **Azure Virtual Machines** |
| :--- | :--- | :--- | :--- |
| **Modern 8-vCPU / 32GB Flagship** | `n4-standard-8` (~\$0.36–\$0.39/hr US) | `m7i.2xlarge` (~\$0.403/hr US-East) | `D8s v5` (~\$0.384/hr East US) |
| **Custom ARM Silicon** | **Google Axion (`C4A`)** | **AWS Graviton4 (`c8g`/`m8g`)** | **Azure Cobalt 100** |
| **Live Migration** | **Yes (Default!)** — zero-reboot host maintenance | **Limited** (mostly reboot/stop-start maintenance on standard instances) | **Partial** (memory-preserving updates for some SKUs, not universal) |
| **Custom CPU/RAM Shapes** | **Yes** (`n4-custom-...` — buy exact RAM needed!) | **No** (fixed t-shirt sizes only) | **No** (fixed t-shirt sizes only) |
| **Networking Scope** | **Global VPC** (subnets span all zones in a region) | **Regional VPC** (each subnet locked to 1 AZ) | **Regional VNet** (subnets span region) |
| **Commitment Discounts** | **Flexible CUDs** (~28% 1-yr / ~46%+ 3-yr) & Resource CUDs (~37% / ~55%+); SUDs on legacy only | **Compute Savings Plans** & Reserved Instances (up to ~66–72% 3-yr RI) | **Savings Plans** & Reservations + **Azure Hybrid Benefit** (huge Windows/SQL license savings!) |
| **Spot VMs** | **Spot VMs** (60–91% off, flat predictable pricing — no auction spikes!) | **EC2 Spot** (up to 90% off, dynamic supply-demand pricing) | **Azure Spot** (up to 90% off, optional max price) |

**Who Wins Compute?**
- **GCP wins** on **developer/ops ergonomics** (Global VPC, Live Migration, custom VM shapes, predictable flat Spot pricing, and GKE Autopilot).
- **AWS wins** on **sheer instance variety** (hundreds of niche SKUs + mature Graviton4 ecosystem).
- **Azure wins** for **Windows Server / SQL Server / Active Directory** shops via Azure Hybrid Benefit licensing discounts.

---

## Comparison 2: Object Storage

| Feature | **GCP Cloud Storage** | **AWS S3** | **Azure Blob Storage** | **Cloudflare R2** *(Specialist)* |
| :--- | :--- | :--- | :--- | :--- |
| **Hot Tier Price (US)** | **~\$0.020/GB** (Regional Standard) | **~\$0.023/GB** (S3 Standard first 50 TB) | **~\$0.018–\$0.024/GB** (Hot LRS/GRS) | **\$0.015/GB** |
| **Coldest Archive Tier** | **Archive** (~\$0.0012/GB, **365d** min, **ms** first-byte access!) | **Glacier Deep Archive** (~\$0.00099/GB, **180d** min, **12–48 hr** restore wait!) | **Archive** (~\$0.00099/GB, **180d** min, **hours** rehydration wait!) | N/A (single tier) |
| **Auto-Tiering** | **Autoclass** (all 4 tiers, free promotions on read) | **S3 Intelligent-Tiering** (monitors & moves, no retrieval fee, small monitoring fee) | **Lifecycle policies** / Smart Tier | N/A |
| **Global / Multi-Region Native** | **Multi-Region (`US`/`EU`/`ASIA`)** & Dual-Region Turbo (15m RPO) | Single-region bucket (Cross-Region Replication needed for multi-region) | LRS / ZRS / GRS / RA-GRS | Global distributed |
| **Internet Egress Cost** | **~\$0.08–\$0.12/GB** | **~\$0.09/GB** (after 100 GB free) | **~\$0.087/GB** (after 100 GB free) | **\$0 (ZERO egress fees!)** |

**Key Insight:** Look closely at **Archive**! AWS Glacier Deep Archive and Azure Archive are slightly cheaper per GB/month (~\$0.00099 vs \$0.0012), **BUT** require **hours of rehydration waiting** before you can read a file. **GCP Archive** delivers **millisecond first-byte retrieval** using the exact same API! Conversely, if you serve petabytes of public downloads/video to the internet, **Cloudflare R2** eliminates the \$0.09–\$0.12/GB egress bill entirely.

---

## Comparison 3: Data Warehouse

| Feature | **GCP BigQuery** | **AWS Redshift** | **Azure Synapse / Microsoft Fabric** | **Snowflake** *(Multi-Cloud)* |
| :--- | :--- | :--- | :--- | :--- |
| **Architecture** | **100% Serverless** (Dremel + Colossus; zero clusters to size) | **Provisioned RA3 clusters** or **Redshift Serverless (RPUs)** | **Fabric Capacity Units (F-SKUs)** unifying Spark, SQL, Power BI | **Virtual Warehouses** (T-shirt XS → 6XL compute clusters over S3/GCS/Blob) |
| **Idle Cost** | **\$0** on On-Demand (and Autoscaling Editions can scale to 0!) | **Provisioned:** Pays 24/7. **Serverless:** Scales to 0 after idle timeout (billed in RPU-hours) | **Fabric Capacity:** Billed 24/7 unless capacity is paused manually | **\$0** when Virtual Warehouse auto-suspends (60s minimum per wake-up) |
| **Billing Unit** | **\$6.25/TiB scanned** (1 TiB free/mo) OR **Editions (\$0.04–\$0.10/slot-hr)** | **RPU-hours** (~\$0.375/RPU-hr) or **RA3 node-hours** | **Capacity Units** (e.g., F64 SKU) | **Credits/hour** (~\$2–\$4/credit depending on edition; 1 XS = 1 credit/hr) |
| **Built-in ML & AI** | **BQML + Gemini SQL (`ML.GENERATE_TEXT`)** built in | Redshift ML (calls SageMaker) | Fabric Data Science / Copilot | Snowflake Cortex AI |
| **Multi-Cloud / Open Formats** | **BigLake + BigQuery Omni** (Iceberg in GCS/S3/Azure) | Redshift Spectrum / Iceberg | OneLake (Delta Parquet native) | Apache Iceberg tables |

**Who Wins Data Warehousing?**
- **BigQuery wins** for **zero-ops serverless simplicity, ad-hoc exploration (1 TiB free/mo, \$0 idle), huge JSON/nested scale, and built-in SQL+AI (`BQML`/Gemini)**.
- **Snowflake wins** for **multi-cloud portability**, clean SaaS UX, and strict workload isolation via instant-suspend Virtual Warehouses.
- **Redshift wins** if your entire pipeline is already deeply inside AWS (Kinesis/Glue/IAM) with steady high-concurrency RA3 saturation.
- **Microsoft Fabric wins** if your company lives on **Power BI + M365 + Azure Enterprise Agreements**.

---

## Comparison 4: AI/ML Platform

| Feature | **GCP Vertex AI** | **AWS Bedrock + SageMaker** | **Azure AI Foundry + Azure ML** |
| :--- | :--- | :--- | :--- |
| **Flagship Exclusive Models** | **Google Gemini** (1M–2M context, native video/audio), **Imagen**, **Veo** | Strongest multi-vendor **Bedrock** marketplace (Claude, Nova, Llama, Cohere) | **Exclusive enterprise OpenAI partner** (GPT, o-series, DALL-E) |
| **Custom Silicon** | **Google TPUs** (v5e, v5p, Trillium, Ironwood) + NVIDIA GPUs | **AWS Trainium & Inferentia** + NVIDIA GPUs | Primarily **NVIDIA GPUs** (H100/B200) |
| **Unified vs Split Experience** | **One unified platform** (GenAI + Agents + Vector + MLOps all in Vertex AI) | Split between **Bedrock** (GenAI) and **SageMaker** (MLOps/custom) | **Azure AI Foundry** unifying OpenAI/models + **Azure ML** |
| **Enterprise Strengths** | Lowest friction connecting BigQuery + GCS + Gemini + TPUs | Massive ecosystem + PrivateLink + Bedrock Guardrails | Deep Entra ID, Microsoft 365 Copilot, compliance & hybrid agreements |

---

## Worked TCO Cost Scenarios (Step-by-Step Math)

> **Disclaimer:** Prices below use standard US region benchmark rates (`us-central1`, `us-east-1`, `East US`) for illustration. Always verify live quotes in each cloud's Pricing Calculator.

### Scenario A: Always-On Web/API Tier (10 VMs × 8 vCPU / 32 GB RAM, 730 hrs/month)

Suppose we run **10 general-purpose Linux VMs** 24/7 (`730 hours/month`) plus **1 TB total SSD block storage** (`10 × 100 GB`).

| Cost Line | **GCP (`n4-standard-8`)** | **AWS (`m7i.2xlarge`)** | **Azure (`D8s v5`)** |
| :--- | :--- | :--- | :--- |
| **On-Demand VM Rate** | \$0.38/hr *(midpoint of \$0.36–\$0.39)* | \$0.403/hr | \$0.384/hr |
| **Monthly Compute (On-Demand)** | `10 × 730 × $0.38` = **\$2,774.00** | `10 × 730 × $0.403` = **\$2,941.90** | `10 × 730 × $0.384` = **\$2,803.20** |
| **With 1-Year Commitment** | ~28% Flex CUD: **~\$1,997.28** *(~37% Resource CUD: ~\$1,747.62)* | ~37% 1-Yr Savings Plan: **~\$1,853.40** | ~38% 1-Yr RI: **~\$1,737.98** |
| **With 3-Year Commitment** | ~46% Flex CUD: **~\$1,497.96** *(~55% Resource CUD: ~\$1,248.30)* | ~58% 3-Yr Savings Plan: **~\$1,235.60** | ~60% 3-Yr RI: **~\$1,121.28** |
| **1 TB Block Storage (Baseline SSD)** | Hyperdisk Balanced ~\$0.08/GB + IOPS ≈ **~\$90–\$110/mo** | EBS `gp3` (3,000 IOPS free) `1,000 × $0.08` = **\$80.00/mo** | Premium SSD `P10` (`~$19.71 × 10` for 128GB tiers) ≈ **~\$197/mo** *(or Standard SSD ~$75)* |

**Takeaway:** Compute prices across all three are within ~5–10% of each other. **Real savings come from architecture** (e.g., if average CPU is 15%, moving to **GCP `C4A` ARM** or **Cloud Run** / **Spot VMs** cuts that \$2,774 bill under **\$900/mo**!).

---

### Scenario B: Data Lake Storage + Internet Egress (100 TB Stored + 10 TB/mo Internet Download)

Suppose you store **50 TB Hot** + **50 TB Cold (accessed quarterly)**, and users download **10 TB/month** over the public internet.

| Cost Line | **GCP Cloud Storage (`us-central1`)** | **AWS S3 (`us-east-1`)** | **Azure Blob (`East US` Hot/Cool/Cold)** | **Cloudflare R2** |
| :--- | :--- | :--- | :--- | :--- |
| **50 TB Hot Storage** | `50,000 × $0.020` = **\$1,000** | `50,000 × $0.023` = **\$1,150** | `50,000 × $0.018` = **\$900** | `50,000 × $0.015` = **\$750** |
| **50 TB Cold Storage** | Coldline: `50,000 × $0.004` = **\$200** | Glacier Instant Retrieval: `50,000 × $0.004` = **\$200** | Cold tier: `50,000 × $0.0036` = **\$180** | `50,000 × $0.015` = **\$750** |
| **10 TB Internet Egress** | `10,000 × $0.12` (Tier 1) = **\$1,200** *(lower at volume/Standard Tier)* | `(10,000 - 100) × $0.09` = **\$891** | `(10,000 - 100) × $0.087` = **\$861.30** | **\$0.00** |
| **Total Monthly Est.** | **~\$2,400 / mo** *(drops if using Cloud CDN / Standard Tier)* | **~\$2,241 / mo** | **~\$1,941.30 / mo** | **\$1,500 / mo** |

**Takeaway:** **Egress dominates the bill!** At 10 TB/month egress, bandwidth costs roughly as much as storing 100 TB! Always front public assets with **Cloud CDN** (or R2 for egress-heavy media).

---

### Scenario C: Analytics Warehouse — Bursty Startup vs Heavy Enterprise

Compare **50 TB compressed/logical data stored**, with two usage profiles:
1. **Profile 1 (Bursty Startup):** Team runs ad-hoc queries scanning **20 TiB/month** total, idle 20 hours/day.
2. **Profile 2 (Heavy BI Enterprise):** Constant dashboards scanning **500 TiB/month** total (~8 hours/day active concurrency).

#### Profile 1: Bursty Startup (20 TiB/mo scanned, 50 TB stored)
- **BigQuery On-Demand:**
  - Storage (50 TB, assuming 50% Active / 50% Long-Term Logical at US \$0.02 / \$0.01): `(25,000 × $0.02) + (25,000 × $0.01)` = **\$750/mo**
  - Compute: `(20 - 1 free TiB) × $6.25` = **\$118.75/mo**
  - **Total = ~\$868.75/mo** *(Zero cluster management, \$0 when sleeping!)*
- **AWS Redshift Serverless (32 RPUs base, active ~4 hrs/day = 120 hrs/mo):**
  - Compute: `32 RPUs × 120 hrs × $0.375` = **\$1,440/mo**
  - Storage (50 TB managed storage ~\$0.024/GB): **\$1,200/mo**
  - **Total = ~\$2,640/mo**

#### Profile 2: Heavy BI Enterprise (500 TiB/mo scanned)
- **BigQuery On-Demand Trap:** `499 × $6.25` = **\$3,118.75/mo** compute alone (plus \$750 storage = **\$3,868.75/mo**).
- **BigQuery Enterprise Edition (Switch to Slots!):**
  - Suppose 100 autoscaling slots run 8 hrs/day × 30 days = `24,000 slot-hours/mo`.
  - At \$0.06/slot-hr (Pay-As-You-Go Enterprise): `24,000 × $0.06` = **\$1,440/mo** compute (+ \$750 storage = **\$2,190/mo**, or even less with 1-yr/3-yr slot commitments + Physical storage compression!).
- **Snowflake (Medium 4-credit/hr warehouse running 8 hrs/day × 30 days = 240 hrs/mo @ \$3/credit Enterprise):**
  - Compute: `240 × 4 × $3` = **\$2,880/mo** (+ ~\$1,150 storage = **~\$4,030/mo**).

**Takeaway:** BigQuery On-Demand crushes spiky/ad-hoc teams, while switching to **BigQuery Editions + Physical Storage** crushes costs for heavy enterprise BI!

---

### Scenario D: GenAI RAG App (100M Input Tokens + 20M Output Tokens / Month)

Compare serverless managed LLM inference (representative fast-tier pricing vs flagship):
- **GCP Vertex AI (`Gemini Flash` tier, e.g., ~\$0.30–\$0.75/1M input, ~\$2.50–\$3.75/1M output — using \$0.75 / \$3.75 benchmark):**
  - Input: `100 × $0.75` = **\$75.00**
  - Output: `20 × $3.75` = **\$75.00**
  - **Total LLM Tokens = \$150.00/mo** *(and even cheaper with **Context Caching** if 70% of input is repeated system docs, or **Batch API** at 50% off!)*
- **Contrast with Self-Hosting an Open 70B Model on Dedicated GPUs (24/7):**
  - Even 2× NVIDIA L4 or 1× A100 80GB node running 24/7 (`730 hrs × ~$3.00–$4.00/hr`) costs **\$2,190–\$2,920/mo** even if only 10 users visit!
  - **Expert Rule:** **Always start with Serverless Model APIs (Gemini Flash/Pro)** until your sustained token volume exceeds ~\$3,000+/month and saturates dedicated GPUs/TPUs 24/7!

---

## The 7 Hidden Cost Traps

1. **Cross-AZ / Cross-Zone Data Transfer:** Splitting microservices and databases across zones in the same region adds **~\$0.01/GB** on *both* AWS and GCP for chatty traffic.
2. **NAT Gateway Processing Fees:** Pushing 50 TB through a managed NAT Gateway (GCP Cloud NAT or AWS NAT Gateway) adds per-GB processing charges! Always enable **Private Google Access** (GCP) or **S3/DynamoDB VPC Endpoints** (AWS) so GCS/BigQuery traffic stays private and skips NAT!
3. **Forgotten Detached Disks, Static IPs & Snapshots:** Deleting a VM without `auto-delete=yes` on its Hyperdisk leaves an orphan disk billing every month.
4. **Idle GPU/Vector Search Endpoints:** Deployed Vertex AI / SageMaker GPU endpoints and Vector Search nodes bill 24/7 hourly even at 0 requests.
5. **Unpartitioned `SELECT *` in BigQuery:** Scanning 10 TB to inspect 5 rows burns \$62.50 per click.
6. **Early Deletion in Cold/Archive Storage:** Deleting Archive objects on day 10 still bills you for the remaining 355 days (GCP) or 170 days (AWS/Azure).
7. **Logical vs Physical Storage in BigQuery:** Paying Logical uncompressed rates for JSON/log tables that compress 6× under Physical storage billing!

[← Previous: Vertex AI Deep Dive](./05-vertex-ai-deep-dive.md) | [Back to Roadmap](./README.md) | [Next: Master Cheatsheet →](./07-master-cheatsheet.md)
