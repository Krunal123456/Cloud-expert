# 08 — Hands-On Labs & Architect Case Studies

> **Goal of this module:** Turn theory into muscle memory! Run 4 practical CLI/Python labs designed to stay inside Free Tier or cost just pennies (with full cleanup scripts!), then test your mastery on 5 real-world Staff Cloud Architect design scenarios.

[← Previous: Master Cheatsheet](./07-master-cheatsheet.md) | [Back to Roadmap](./README.md)

---

## Prerequisites for Labs
1. A Google Cloud Project with Billing enabled (new accounts receive \$300 free credits for 90 days; set a **Billing Budget Alert** at \$5 and \$20 first!).
2. Either **Google Cloud Shell** (built right into the top-right of Cloud Console — pre-installed with `gcloud`, `bq`, Python!) or local `gcloud` CLI.

```bash
# Set your project ID once
export PROJECT_ID="your-gcp-project-id"
export REGION="us-central1"
export ZONE="us-central1-a"
gcloud config set project "$PROJECT_ID"
```

---

## Lab 1: Provision a Private `N4` VM + Hyperdisk + IAP SSH (Zero Public IP)

**What you'll learn:** How real production VMs are deployed without exposing SSH port 22 to the public internet. *(Est. cost: < \$0.05 if deleted right after lab.)*

```bash
# 1. Enable Compute & IAP APIs
gcloud services enable compute.googleapis.com iap.googleapis.com

# 2. Allow IAP SSH proxy IP range (35.235.240.0/20) to reach port 22 privately
gcloud compute firewall-rules create allow-ssh-from-iap \
  --network=default \
  --direction=INGRESS \
  --action=ALLOW \
  --rules=tcp:22 \
  --source-ranges=35.235.240.0/20

# 3. Launch a private n4-standard-2 VM with Hyperdisk Balanced & no external IP
gcloud compute instances create lab-n4-vm \
  --zone="$ZONE" \
  --machine-type=n4-standard-2 \
  --create-disk=auto-delete=yes,boot=yes,type=hyperdisk-balanced,size=30,image-family=debian-12,image-project=debian-cloud \
  --no-address \
  --shielded-secure-boot

# 4. SSH in securely without a public IP!
gcloud compute ssh lab-n4-vm --zone="$ZONE" --tunnel-through-iap --command="lscpu | head -n 15 && free -h"

# 5. CLEANUP (Stop billing immediately!)
gcloud compute instances delete lab-n4-vm --zone="$ZONE" --quiet
gcloud compute firewall-rules delete allow-ssh-from-iap --quiet
```

---

## Lab 2: Secure Cloud Storage Bucket + Lifecycle + Autoclass

**What you'll learn:** Enforcing UBLA, uploading files via `gcloud storage`, inspecting storage footprint, and cleaning up. *(Est. cost: \$0.00 within Free Tier.)*

```bash
export BUCKET_NAME="${PROJECT_ID}-lab-storage-$(date +%s)"

# 1. Enable Storage API & create bucket with UBLA + Autoclass
gcloud services enable storage.googleapis.com
gcloud storage buckets create "gs://${BUCKET_NAME}" \
  --location="$REGION" \
  --uniform-bucket-level-access \
  --enable-autoclass

# 2. Create sample files and upload in parallel
mkdir -p /tmp/gcs_lab && echo '{"event":"signup","plan":"pro"}' > /tmp/gcs_lab/sample.json
gcloud storage cp -r /tmp/gcs_lab/* "gs://${BUCKET_NAME}/raw/"

# 3. Inspect object metadata & storage class
gcloud storage ls -L "gs://${BUCKET_NAME}/raw/sample.json"

# 4. CLEANUP
gcloud storage rm -r "gs://${BUCKET_NAME}"
rm -rf /tmp/gcs_lab
```

---

## Lab 3: BigQuery Partitioning, Clustering, Dry-Run & Time Travel

**What you'll learn:** Prove to yourself how partitioning slashes scanned bytes, and rescue accidentally deleted rows using Time Travel! *(Est. cost: \$0.00 — stays well inside 1 TiB/mo Free Tier.)*

```bash
gcloud services enable bigquery.googleapis.com

# 1. Create dataset
bq mk --dataset --location=US "${PROJECT_ID}:lab_analytics"

# 2. Create a Partitioned + Clustered table and insert 2 days of sample rows
bq query --use_legacy_sql=false "
CREATE OR REPLACE TABLE \`${PROJECT_ID}.lab_analytics.orders\` (
  order_id STRING,
  order_date DATE,
  country STRING,
  amount NUMERIC
)
PARTITION BY order_date
CLUSTER BY country
OPTIONS (require_partition_filter = TRUE);

INSERT INTO \`${PROJECT_ID}.lab_analytics.orders\` VALUES
  ('o1', '2026-12-01', 'US', 99.50),
  ('o2', '2026-12-01', 'IN', 45.00),
  ('o3', '2026-12-02', 'US', 120.00);
"

# 3. Dry-run a query to inspect bytes scanned BEFORE paying
bq query --use_legacy_sql=false --dry_run \
  "SELECT country, SUM(amount) FROM \`${PROJECT_ID}.lab_analytics.orders\` WHERE order_date = '2026-12-01' GROUP BY 1"

# 4. Simulate accidental delete & recover with Time Travel!
bq query --use_legacy_sql=false \
  "DELETE FROM \`${PROJECT_ID}.lab_analytics.orders\` WHERE order_date = '2026-12-01';"

bq query --use_legacy_sql=false \
  "SELECT * FROM \`${PROJECT_ID}.lab_analytics.orders\` FOR SYSTEM_TIME AS OF TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 15 SECOND) WHERE order_date >= '2026-12-01';"

# 5. CLEANUP
bq rm -r -f -d "${PROJECT_ID}:lab_analytics"
```

---

## Lab 4: Vertex AI Gemini Structured Output via Python

**What you'll learn:** Call Gemini via Vertex AI using Application Default Credentials (zero API keys) and enforce strict JSON output. *(Est. cost: < \$0.01.)*

```bash
gcloud services enable aiplatform.googleapis.com
gcloud auth application-default login
pip install google-genai pydantic
```

```python
import os
from google import genai
from google.genai import types
from pydantic import BaseModel

client = genai.Client(
    vertexai=True,
    project=os.environ["PROJECT_ID"],
    location="us-central1",
)

class ArchitectureChoice(BaseModel):
    compute_service: str
    storage_service: str
    analytics_service: str
    why: str

res = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="We need a serverless REST API storing uploaded PDFs and analyzing usage logs.",
    config=types.GenerateContentConfig(
        response_mime_type="application/json",
        response_schema=ArchitectureChoice,
        temperature=0.0,
    ),
)
print(res.text)
```

---

## 5 Real-World Architect Case Studies

Try designing each one yourself before reading the Expert Solution!

### Case Study 1: The Spiky E-Commerce Startup
- **Problem:** A startup runs a containerized Python API with 0 users from 1 AM–7 AM and 20,000 requests/min during flash sales, plus stores 5 TB of product images.
- **Expert GCP Architecture:**
  - **Cloud Run** (scales 0 → N automatically) instead of 24/7 Compute Engine VMs.
  - **Cloud Storage (`Standard`) + Cloud CDN** for product images (cuts egress bills dramatically).
  - **Cloud SQL (Postgres)** for live orders + streaming CDC/events into **BigQuery On-Demand** for analytics.

### Case Study 2: Migrating a Legacy 12 TB SAP HANA ERP
- **Problem:** Needs 12 TB of RAM in a single vertical node with ultra-high disk IOPS and predictable 3-year costs.
- **Expert GCP Architecture:**
  - **Compute Engine `X4`** (supports 6–32 TB RAM!) + **Hyperdisk Extreme** (decoupled massive IOPS) + **3-Year Resource CUD** (~55%+ savings).
  - Automated snapshots to **GCS Nearline** + cross-region backup to **GCS Coldline/Archive**.

### Case Study 3: Petabyte Analytics Team Burning \$15,000/mo on BigQuery
- **Problem:** 300 analysts run Looker dashboards all day on a 400 TB table; On-Demand bills exploded.
- **Expert GCP Architecture:**
  1. Partition all large tables by `DATE` (`require_partition_filter = TRUE`) + `CLUSTER BY` top filter columns.
  2. Create **Materialized Views** for dashboard KPIs + enable **BI Engine** for sub-second cache hits.
  3. Switch compute from On-Demand to **BigQuery Enterprise Edition** (baseline slots + autoscaling slots + 1-yr/3-yr slot commitment).
  4. Check `INFORMATION_SCHEMA.TABLE_STORAGE` and switch compressed datasets to **Physical Storage Billing**.

### Case Study 4: Enterprise Private Document Q&A (RAG) for 50,000 PDFs
- **Problem:** Legal team wants an AI chatbot over 50,000 confidential contracts stored in Google Cloud, with strict zero-training guarantees and citations.
- **Expert GCP Architecture:**
  - Store PDFs in **GCS (`us-central1`, UBLA + CMEK)**.
  - Use **Vertex AI Search / Grounding** (fast turnkey hybrid search + ACL enforcement + citations) OR chunk + embed with `text-embedding-005` into **Vertex AI Vector Search** / **BigQuery Vector Search**.
  - Serve answers with **Gemini Flash + Context Caching** inside **VPC Service Controls** (zero data retention guarantee).

### Case Study 5: Training a Custom Vision/LLM Model on Budget
- **Problem:** ML team wants to fine-tune an open-weights 8B model on 2 TB of images/text stored in GCS without paying \$10,000 in idle GPU bills.
- **Expert GCP Architecture:**
  - Enable **Hierarchical Namespace (HNS) + Anywhere Cache** on the GCS `us-central1` training bucket (fast local SSD reads, zero remote egress).
  - Run **Vertex AI Custom Training** using **Spot VMs** (60–70% cheaper) saving checkpoints to GCS every 15 minutes.
  - Deploy model behind **Vertex AI Endpoints** on cost-efficient **NVIDIA L4** or **TPU v5e/v6e** with autoscaling, or run offline **Batch Prediction** if real-time latency isn't required.

[← Previous: Master Cheatsheet](./07-master-cheatsheet.md) | [Back to Roadmap](./README.md)
