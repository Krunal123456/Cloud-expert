# 08 — 5-Pillar Hands-On Labs & Architect Case Studies

> **Goal of this module:** Practice every one of the 5 pillars (**Compute Engine, Kubernetes/GKE, Cloud Storage, BigQuery, Vertex AI**) with safe, low/zero-cost CLI & Python labs (complete with cleanup commands!), then challenge yourself on **5 interactive Staff Cloud Architect design scenarios**.

[← Previous: Master Cheatsheet](./07-master-cheatsheet.md) | [Back to Roadmap](./README.md)

---

## Prerequisites for Labs
1. A Google Cloud Project with Billing enabled (set a **Billing Budget Alert** at \$5 and \$20 first!).
2. **Google Cloud Shell** (pre-installed with `gcloud`, `kubectl`, `bq`, Python!) or local `gcloud` CLI.

```bash
export PROJECT_ID="your-gcp-project-id"
export REGION="us-central1"
export ZONE="us-central1-a"
gcloud config set project "$PROJECT_ID"
```

---

## Lab 1 (Compute Engine): Private `N4` VM + Hyperdisk + IAP SSH

**What you'll learn:** Provisioning a modern 4-series VM with Hyperdisk Balanced and connecting securely with zero public IP. *(Est. cost: < \$0.05 if cleaned up after lab.)*

```bash
# 1. Enable Compute & IAP APIs
gcloud services enable compute.googleapis.com iap.googleapis.com

# 2. Allow IAP SSH proxy IP range (35.235.240.0/20) to reach port 22 privately
gcloud compute firewall-rules create allow-ssh-from-iap \
  --network=default --direction=INGRESS --action=ALLOW --rules=tcp:22 --source-ranges=35.235.240.0/20

# 3. Launch a private n4-standard-2 VM with Hyperdisk Balanced & zero public IP
gcloud compute instances create lab-n4-vm \
  --zone="$ZONE" \
  --machine-type=n4-standard-2 \
  --create-disk=auto-delete=yes,boot=yes,type=hyperdisk-balanced,size=30,image-family=debian-12,image-project=debian-cloud \
  --no-address \
  --shielded-secure-boot

# 4. SSH in securely without any public IP!
gcloud compute ssh lab-n4-vm --zone="$ZONE" --tunnel-through-iap --command="lscpu | head -n 15 && free -h"

# 5. CLEANUP (Stop billing immediately!)
gcloud compute instances delete lab-n4-vm --zone="$ZONE" --quiet
gcloud compute firewall-rules delete allow-ssh-from-iap --quiet
```

---

## Lab 2 (Kubernetes / GKE): Autopilot Cluster + Deployment + Service + HPA

**What you'll learn:** Launching a zero-ops GKE Autopilot cluster, deploying a containerized app, scaling it with HPA, and cleaning up. *(Est. cost: < \$0.15 if deleted right after lab; 1st Autopilot cluster waives \$0.10/hr fee.)*

```bash
# 1. Enable Kubernetes Engine API & create a GKE Autopilot cluster
gcloud services enable container.googleapis.com
gcloud container clusters create-auto lab-gke-autopilot --region="$REGION"

# 2. Connect kubectl to your cluster
gcloud container clusters get-credentials lab-gke-autopilot --region="$REGION"

# 3. Deploy NGINX, expose via ClusterIP, and attach an HPA autoscaler
kubectl create deployment web-demo --image=nginx:alpine --replicas=2
kubectl set resources deployment/web-demo --requests=cpu=100m,memory=128Mi --limits=cpu=250m,memory=256Mi
kubectl expose deployment web-demo --port=80 --target-port=80 --type=ClusterIP
kubectl autoscale deployment web-demo --min=2 --max=6 --cpu-percent=70

# 4. Watch Autopilot provision capacity and verify Pods + HPA
kubectl get pods -w
kubectl get hpa web-demo

# 5. CLEANUP (Stop Pod billing immediately!)
gcloud container clusters delete lab-gke-autopilot --region="$REGION" --quiet
```

---

## Lab 3 (Cloud Storage): Secure Bucket + UBLA + Autoclass

**What you'll learn:** Enforcing UBLA, enabling Autoclass, uploading via `gcloud storage`, inspecting metadata, and cleaning up. *(Est. cost: \$0.00 inside Free Tier.)*

```bash
export BUCKET_NAME="${PROJECT_ID}-lab-storage-$(date +%s)"

# 1. Enable Storage API & create bucket with UBLA + Autoclass
gcloud services enable storage.googleapis.com
gcloud storage buckets create "gs://${BUCKET_NAME}" \
  --location="$REGION" \
  --uniform-bucket-level-access \
  --enable-autoclass

# 2. Upload sample file in parallel & inspect metadata
mkdir -p /tmp/gcs_lab && echo '{"event":"signup","plan":"pro"}' > /tmp/gcs_lab/sample.json
gcloud storage cp -r /tmp/gcs_lab/* "gs://${BUCKET_NAME}/raw/"
gcloud storage ls -L "gs://${BUCKET_NAME}/raw/sample.json"

# 3. CLEANUP
gcloud storage rm -r "gs://${BUCKET_NAME}"
rm -rf /tmp/gcs_lab
```

---

## Lab 4 (BigQuery): Partitioning, Clustering, Dry-Run & Time Travel

**What you'll learn:** Prove how Partitioning cuts scanned bytes, and rescue accidentally deleted rows with Time Travel! *(Est. cost: \$0.00 inside 1 TiB/mo Free Tier.)*

```bash
gcloud services enable bigquery.googleapis.com

# 1. Create dataset & Partitioned + Clustered table
bq mk --dataset --location=US "${PROJECT_ID}:lab_analytics"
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

# 2. Dry-run query before paying
bq query --use_legacy_sql=false --dry_run \
  "SELECT country, SUM(amount) FROM \`${PROJECT_ID}.lab_analytics.orders\` WHERE order_date = '2026-12-01' GROUP BY 1"

# 3. Delete rows & recover using Time Travel!
bq query --use_legacy_sql=false \
  "DELETE FROM \`${PROJECT_ID}.lab_analytics.orders\` WHERE order_date = '2026-12-01';"
bq query --use_legacy_sql=false \
  "SELECT * FROM \`${PROJECT_ID}.lab_analytics.orders\` FOR SYSTEM_TIME AS OF TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 15 SECOND) WHERE order_date >= '2026-12-01';"

# 4. CLEANUP
bq rm -r -f -d "${PROJECT_ID}:lab_analytics"
```

---

## Lab 5 (Vertex AI): Gemini Structured Output & Embeddings via Python

**What you'll learn:** Call Gemini via Vertex AI using ADC (zero API keys) and enforce strict Pydantic JSON output. *(Est. cost: < \$0.01.)*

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
    compute_pillar: str
    storage_pillar: str
    analytics_pillar: str
    why: str

res = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="We run containerized microservices storing PDFs and analyzing usage logs.",
    config=types.GenerateContentConfig(
        response_mime_type="application/json",
        response_schema=ArchitectureChoice,
        temperature=0.0,
    ),
)
print(res.text)
```

---

## 5 Real-World Architect Case Studies (Interactive Challenges)

Design your own **5-Pillar Architecture** first, then expand each solution to check your design!

### Case Study 1: Spiky Containerized E-Commerce Platform + Media Assets
- **Problem:** A retail startup runs 12 Dockerized microservices (Node/Go) with 5× flash-sale traffic bursts, stores 10 TB of product images uploaded by sellers, and analyzes daily order funnels.

<details>
<summary>Reveal Expert 5-Pillar Solution</summary>

- **Kubernetes (`GKE Autopilot`):** Containerized microservices with **HPA** + **Gateway API (Container-Native NEGs)** + **Spot Pods** for async workers; **Workload Identity** so Pods never touch JSON keys.
- **Cloud Storage (`GCS Standard` + Cloud CDN + Signed URLs):** Sellers upload images directly to GCS via 15-min **Signed URLs** (zero API bandwidth bottleneck!), served globally via Cloud CDN.
- **BigQuery (`On-Demand`):** Order events loaded via **Storage Write API** into a **Partitioned + Clustered** table for near-real-time funnel analytics.

</details>

### Case Study 2: Migrating a Legacy 12 TB SAP HANA ERP
- **Problem:** Enterprise ERP requires 12 TB of RAM in a single non-sharded node, massive disk IOPS, zero public internet exposure, and predictable 3-year costs.

<details>
<summary>Reveal Expert 5-Pillar Solution</summary>

- **Compute Engine (`X4` + `Hyperdisk Extreme` + `3-Year Resource CUD`):** `X4` scales 6–32 TB RAM, **Hyperdisk Extreme** delivers decoupled massive IOPS, and a 3-year Resource CUD cuts bills ~55%+. Admins connect via **IAP (`--tunnel-through-iap`)** with zero public IPs.
- **Cloud Storage (`Nearline` + `Archive`):** Automated backups & snapshots archived safely with **UBLA** and **Bucket Lock**.

</details>

### Case Study 3: Petabyte Analytics Team Burning \$15,000/mo on BigQuery
- **Problem:** 300 analysts run BI dashboards all day over a 400 TB unpartitioned JSON events table using `SELECT *`, causing runaway On-Demand bills.

<details>
<summary>Reveal Expert 5-Pillar Solution</summary>

- **BigQuery Schema & Caching:** Partition by `DATE` (`require_partition_filter = TRUE`), `CLUSTER BY` top dashboard columns, replace repeated KPI scans with **Materialized Views + BI Engine**, and denormalize child events into `ARRAY<STRUCT>`.
- **BigQuery Pricing Levers:** Switch from On-Demand to **BigQuery Enterprise Edition** (baseline + autoscaling slots with 1-yr/3-yr CUD), verify compression in `INFORMATION_SCHEMA.TABLE_STORAGE`, and switch to **Physical Storage Billing**.
- **Cloud Storage (`BigLake`):** Keep cold raw Parquet/Iceberg history in **GCS Regional Coldline** queried seamlessly via BigLake when needed.

</details>

### Case Study 4: Enterprise Private Document Q&A (RAG) for 50,000 Confidential PDFs
- **Problem:** Legal team wants an AI assistant over 50,000 confidential contracts with strict zero-training guarantees, ACL access enforcement, and page citations.

<details>
<summary>Reveal Expert 5-Pillar Solution</summary>

- **Cloud Storage (`us-central1`, UBLA + PAP + CMEK):** Stores raw PDFs inside the same region as compute.
- **Vertex AI (`Vertex AI Search / Grounding` + `Gemini Flash` + `Context Caching`):** Turnkey hybrid semantic + keyword search with document-level ACLs and citations, wrapped inside **VPC Service Controls** (zero data retention guarantee).
- **Kubernetes (`GKE Autopilot`):** Hosts the internal React/FastAPI portal using **Workload Identity** + Private Internal Load Balancer.

</details>

### Case Study 5: Training & Serving a Custom Open-Weights LLM on Budget
- **Problem:** ML team wants to fine-tune an open-weights 8B model on 2 TB of training shards in GCS and serve low-latency inference without wasting \$10,000/mo on idle GPUs.

<details>
<summary>Reveal Expert 5-Pillar Solution</summary>

- **Cloud Storage (`HNS + Anywhere Cache`):** Regional bucket with **Hierarchical Namespace** for fast shard ops and **Anywhere Cache** (local NVMe SSD cache) eliminating repeated GPU data-loading bottlenecks.
- **Vertex AI (`Custom Training on Spot GPUs` + `GCS Checkpointing`):** Cuts training GPU costs 60–70% while surviving Spot preemptions every 15 minutes.
- **Kubernetes (`GKE Standard` GPU Pool + `gcsfuse` CSI) or `Vertex AI Endpoints`:** Serves `vLLM` on cost-effective **NVIDIA L4** / **TPU v5e** autoscaling nodes streaming weights directly from GCS Anywhere Cache!

</details>

[← Previous: Master Cheatsheet](./07-master-cheatsheet.md) | [Back to Roadmap](./README.md)
