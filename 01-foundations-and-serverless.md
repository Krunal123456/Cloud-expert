# 01 — Cloud Foundations & "What Is Serverless?" (Zero to Architect)

> **Goal of this module:** If you have never touched a cloud provider before, this chapter gives you the mental models you need so every other GCP service (Compute Engine, Cloud Storage, BigQuery, Vertex AI) clicks immediately.

[← Back to Roadmap](./README.md) | [Next: Compute Engine & v4 Machines →](./02-compute-engine-and-v4-machines.md)

---

## Table of Contents
1. [Level 0 (Noob): What Is "The Cloud"?](#level-0-noob-what-is-the-cloud)
2. [Level 0 (Noob): What Does "Serverless" Actually Mean?](#level-0-noob-what-does-serverless-actually-mean)
3. [Level 1: The Cloud Responsibility Spectrum (IaaS → CaaS → PaaS → FaaS → SaaS)](#level-1-the-cloud-responsibility-spectrum)
4. [Level 2: The GCP Serverless Ecosystem](#level-2-the-gcp-serverless-ecosystem)
5. [Level 2: GCP Global Infrastructure (Regions, Zones, Multi-Regions)](#level-2-gcp-global-infrastructure)
6. [Level 2: Resource Hierarchy, IAM & Networking Basics](#level-2-resource-hierarchy-iam--networking-basics)
7. [Level 3 (Expert): How Cloud Billing Actually Works](#level-3-expert-how-cloud-billing-actually-works)
8. [Level 4: Self-Check & Mental Model Cheatbox](#level-4-self-check--mental-model-cheatbox)

---

## Level 0 (Noob): What Is "The Cloud"?

Imagine you want to open a restaurant:
- **On-Premises (Your own data center):** You buy the land, construct the building, buy ovens, hire electricians, install generators, and pay for electricity 24/7 — even if zero customers show up on Tuesday afternoon. If 1,000 customers suddenly arrive on Friday night, your kitchen physically cannot fit them.
- **The Cloud (GCP, AWS, Azure):** Instead of building a kitchen, you rent kitchen space, ovens, or even a fully staffed catering service inside someone else's massive industrial kitchen (Google's global data centers), paying only for what you use and scaling up or down in minutes.

In technical terms, **"the cloud"** is simply **someone else's computers (servers, hard drives, networking cables, and AI chips) that you rent over the internet via APIs and dashboards**.

---

## Level 0 (Noob): What Does "Serverless" Actually Mean?

Beginners get confused by the word **"serverless"** because *there are still physical servers running your code!* So why call it serverless?

### The Taxi vs. Owning vs. Renting a Car Analogy
| Ownership Model | Real-World Analogy | Cloud Equivalent | What You Manage | How You Pay |
| :--- | :--- | :--- | :--- | :--- |
| **On-Premises** | Buying a car | Your own server rack | Maintenance, gas, insurance, parking, repairs | Huge upfront cost |
| **Virtual Machine (IaaS)** | Long-term leasing a car | **Compute Engine** | You pick car size (4-cyl vs V8), drive it, park it, pay even while it sits in your driveway overnight | Per second/hour while VM is turned on (even at 0% CPU!) |
| **Serverless** | Taking an Uber / Taxi | **Cloud Run, BigQuery, Cloud Storage** | You just state your destination; you never buy, fuel, size, or park a car | **Only while riding** (per request, per GB scanned, per GB stored). Idle = \$0 compute! |

### The 4 Rules of True Serverless
Whenever a GCP product says it is **"serverless"**, check these four properties:
1. **Zero Server Management:** You never pick an OS version, never patch Linux kernels, never SSH into a machine, and never manage a cluster.
2. **Automatic Scaling (Including Scale-to-Zero):** If 0 users visit your app at 3 AM, capacity drops to 0 and your compute bill drops to \$0. If 10,000 users arrive at 9 AM, Google automatically spins up capacity in seconds.
3. **Pay-Per-Execution / Consumption:** You pay for actual work done (e.g., 200 milliseconds of CPU time, or 50 GB of data scanned in BigQuery) rather than renting an always-on idle machine.
4. **Built-In High Availability:** If one physical machine dies in Google's data center, Google routes your workload to another machine automatically without you writing failover scripts.

### The Subtle Nuance (Expert Reality Check)
- **Cold Starts:** In serverless compute (like Cloud Run or Cloud Run functions), scaling down to **0 instances** saves money, but the very next user might wait ~100ms–2s while Google boots a container. (Setting `min-instances = 1` eliminates cold starts at a small fixed cost.)
- **Serverless ≠ Always Cheapest:** If a service runs at 100% CPU 24 hours a day, 7 days a week, renting a dedicated VM with a 3-year discount is often cheaper per CPU-hour than paying per-request serverless rates. Serverless wins dramatically on **spiky, unpredictable, or low-to-medium traffic**, plus **zero ops labor cost**.
- **Two Flavors of Serverless in Our 4 Core Products:**
  - **BigQuery** is *serverless analytics*: you run SQL; Google secretly assigns hundreds or thousands of "slots" (workers) for 4 seconds, then frees them. You never provision a database server.
  - **Cloud Storage** is *serverless object storage*: you never create a 1 TB disk and run out of space at 1.01 TB; the bucket scales from 1 KB to exabytes automatically.
  - **Vertex AI** has *serverless* modes (calling Gemini APIs, Batch Prediction) AND *managed server* modes (deploying a custom PyTorch model onto dedicated GPU nodes).
  - **Compute Engine** is **NOT serverless** — it is Infrastructure-as-a-Service (IaaS), where you explicitly choose VM shapes (`N4`, `C4`), disks, and manage the OS.

---

## Level 1: The Cloud Responsibility Spectrum

```mermaid
flowchart LR
    OnPrem["On-Premises\nYou manage everything"] --> IaaS["IaaS: Compute Engine\nYou manage OS + App"]
    IaaS --> CaaS["CaaS: GKE\nYou manage K8s + Containers"]
    CaaS --> ServerlessC["Serverless Containers: Cloud Run\nYou bring any container"]
    ServerlessC --> FaaS["FaaS: Cloud Run functions\nYou bring just a function"]
    FaaS --> ServerlessData["Serverless Data/AI\nBigQuery, GCS, Gemini API\nYou bring data or prompt"]
```

| Layer | GCP Examples | You Manage | Google Manages |
| :--- | :--- | :--- | :--- |
| **IaaS** (Infrastructure) | **Compute Engine**, Persistent Disk / Hyperdisk, VPC | OS, patches, runtime, firewall rules, app code, scaling config | Physical servers, power, cooling, hypervisor, Titanium hardware |
| **CaaS** (Containers / K8s) | **Google Kubernetes Engine (GKE)** Standard & Autopilot | Container images, K8s manifests, pod scaling (Autopilot manages nodes for you!) | Control plane (master nodes), hardware; Autopilot also manages worker nodes |
| **Serverless Compute** | **Cloud Run**, **Cloud Run functions**, App Engine | Your container or function code + concurrency settings | OS, runtime patching, HTTPS load balancing, TLS certs, autoscaling 0→N |
| **Serverless Data & AI** | **BigQuery**, **Cloud Storage**, **Vertex AI Gemini API**, Firestore, Pub/Sub | Schema, SQL queries, IAM permissions, prompts, data lifecycle | Cluster sizing, replication, sharding, storage hardware, model serving infrastructure |

---

## Level 2: The GCP Serverless Ecosystem

Even though your deep-dives focus on **Compute Engine, Cloud Storage, BigQuery, and Vertex AI**, an expert knows how GCP's serverless glue connects them:

- **Cloud Run (The Swiss Army Knife of Serverless Compute):** Give it *any* Docker container (Python, Node, Go, Rust, or even a binary), and it serves HTTPS requests, gRPC, WebSockets, or background jobs — scaling from 0 to 1,000+ instances in seconds. *(In modern GCP, Cloud Functions was unified into **Cloud Run functions** — event-driven single functions powered by the Cloud Run runtime.)*
- **Pub/Sub (Serverless Messaging):** Global event bus ("decouple producer from consumer"). Example: a file lands in **Cloud Storage** → triggers a **Pub/Sub** message → triggers **Cloud Run** → inserts rows into **BigQuery**.
- **Eventarc:** Event router connecting 100+ GCP audit/storage events directly to Cloud Run or Workflows.
- **Workflows:** Serverless orchestrator to chain API calls (e.g., GCS → Vertex AI → BigQuery) with automatic retries.
- **Dataflow / Dataproc Serverless:** Serverless Apache Beam (streaming/batch ETL) and serverless Apache Spark without maintaining Hadoop/Spark clusters.

---

## Level 2: GCP Global Infrastructure

Where does your stuff physically live?

1. **Regions (e.g., `us-central1` Iowa, `europe-west1` Belgium, `asia-south1` Mumbai):**
   - An independent geographic area with low-latency network connections between its zones.
   - **Rule:** Network traffic *within* the same region is fast and cheap (or free within same zone). Traffic *across* regions costs money and adds latency.
2. **Zones (e.g., `us-central1-a`, `us-central1-b`, `us-central1-c`):**
   - Isolated physical data centers (separate power, cooling, networking) inside a region. Most regions have 3+ zones.
   - **Expert Rule:** A single Compute Engine VM lives in **one Zone**. If that zone has an outage, a single VM goes down. For production, spread VMs across multiple zones using a Regional Managed Instance Group (MIG).
3. **Dual-Regions & Multi-Regions (e.g., `US`, `EU`, `ASIA`):**
   - **Multi-region** (used by **Cloud Storage** and **BigQuery**): Google automatically replicates your data across geographically distant regions within a continent (e.g., US = Iowa + South Carolina + etc.) for maximum availability and disaster resilience.
   - **Dual-region** (used by **Cloud Storage**): You pick *two specific regions* (e.g., `us-central1` + `us-east1`) for compliance + active-active disaster recovery with optional **Turbo Replication** (15-minute RPO SLA).
4. **Google's Private Global Fiber Network (Jupiter & B4):**
   - Unlike traffic hopping across the public internet, GCP owns massive private subsea cables and software-defined networking. When a user hits a GCP Global Load Balancer in Tokyo for a backend in Iowa, their packet enters Google's edge PoP near Tokyo and rides Google's private fiber the whole way (**Premium Tier networking**).

---

## Level 2: Resource Hierarchy, IAM & Networking Basics

### 1. Resource Hierarchy (How Everything Is Organized)
```mermaid
flowchart TD
    Org["Organization\nmycompany.com"] --> Folder1["Folder: Production"]
    Org --> Folder2["Folder: Sandbox / Dev"]
    Folder1 --> Proj1["Project: prod-analytics\n(BigQuery + GCS)"]
    Folder1 --> Proj2["Project: prod-ai-app\n(Vertex AI + GCE)"]
    Folder2 --> Proj3["Project: dev-playground"]
    Proj1 --> Res1["Bucket / Dataset / VM"]
```
- **Project** is the fundamental billing, quota, API, and isolation boundary in GCP. Every VM, bucket, BigQuery dataset, and Vertex AI endpoint belongs to **exactly one Project**.
- Policies (IAM permissions and Organization Policies) **inherit downward**: grant someone Viewer on a Folder, and they have Viewer on every Project inside it.

### 2. IAM (Identity and Access Management) — "Who Can Do What on Which Resource?"
Every permission in GCP has three parts:
1. **Principal (Who):** A Google Account (`alice@company.com`), a **Service Account** (`my-app@proj.iam.gserviceaccount.com` — identity for code/VMs, *not* humans!), a Google Group, or `allUsers` (public internet — avoid unless hosting public assets!).
2. **Role (What):** A bundle of permissions.
   - **Basic Roles (Legacy — AVOID in prod):** `Owner`, `Editor`, `Viewer` (way too broad!).
   - **Predefined Roles (Best Practice):** Granular per service, e.g., `roles/storage.objectViewer`, `roles/bigquery.dataEditor`, `roles/aiplatform.user`.
   - **Custom Roles:** Pick exact individual permissions (e.g., `storage.objects.get` only).
3. **Resource (Where):** Organization, Folder, Project, or individual resource (e.g., a single GCS bucket or BigQuery table).

> [!CAUTION]
> **Never download JSON Service Account keys** onto laptops or into Docker images if you can avoid it! On GCP (Compute Engine, Cloud Run, GKE), attach a **Service Account** directly to the VM/workload so GCP issues short-lived tokens automatically via the Metadata Server.

### 3. VPC (Virtual Private Cloud) Basics
- In AWS, a VPC is locked to a single region. In **GCP, a VPC is GLOBAL!**
- **Subnets** inside a VPC are **regional** (and span all zones in that region). That means a VM in `us-central1-a` and a VM in `europe-west1-b` in the same VPC can talk over private RFC1918 IP addresses natively without VPNs or VPC peering!
- **Firewall Rules:** Stateful rules controlling Ingress (inbound) and Egress (outbound) traffic by IP range, **Network Tag**, or **Service Account** (Service Account-based firewalling is cleaner and safer than tags).
- **Cloud NAT:** Gives private VMs (with NO external public IP) outbound internet access to download packages without exposing them to inbound internet attacks.
- **IAP (Identity-Aware Proxy):** Lets you SSH/RDP into private VMs with **zero public IP** over HTTPS authenticated by your Google IAM identity!

---

## Level 3 (Expert): How Cloud Billing Actually Works

Beginners look only at hourly VM price. Experts know cloud bills have **4 meters**:
1. **Compute:** vCPU-hours, RAM GiB-hours, GPU/TPU hours, BigQuery slot-hours, or serverless vCPU-seconds.
2. **Storage:** GiB-months (disks, GCS buckets, BigQuery tables, snapshots).
3. **Operations / API Calls:** GCS Class A/B ops, Pub/Sub messages, Vertex AI token counts, BigQuery TiB scanned.
4. **Network Egress (The Silent Budget Killer):**
   - **Ingress (data going INTO GCP):** Almost always **FREE** (\$0).
   - **Same-Zone internal traffic:** **FREE** (\$0).
   - **Cross-Zone traffic (same region):** **~\$0.01/GB** (watch out for chatty microservices across zones!).
   - **Cross-Region traffic:** **~\$0.02–\$0.08+/GB** depending on continent pair.
   - **Internet Egress (GCP → Public Internet):** Typically **\$0.08–\$0.12/GB** (Premium Tier) after small free allowances.

### GCP's 3 Main Discount Levers
- **Sustained Use Discounts (SUDs):** Automatic monthly discounts (up to 20–30%) if you run a VM >25% of the month — **CRITICAL GOTCHA: only applies to legacy families (`N1`, `N2`, `N2D`, `C2`), NOT modern `E2`, `C3`, `N4`, `C4`!**
- **Committed Use Discounts (CUDs):** Commit for **1 year** (~20–37% off) or **3 years** (~45–55%+ off).
  - *Resource-based CUD:* Commit to exact vCPU + RAM in a specific machine family & region.
  - *Compute Flexible CUD (Spend-based):* Commit to \$X/hour of compute spend across `N4`, `C4`, `C4A`, `C4D`, `C3`, `N2`, GKE, and even Cloud Run!
- **Spot VMs:** Spare GCP capacity at **60–91% discount**, with the catch that Google can preempt (stop/delete) the VM with a 30-second notice whenever paying customers need the hardware.

---

## Level 4: Self-Check & Mental Model Cheatbox

Test yourself before moving on:
1. **Why is BigQuery "serverless" while Compute Engine is not?**
   - *Answer:* BigQuery requires zero server/cluster provisioning, auto-scales workers (slots) per query, and charges \$0 compute when idle (on On-Demand). Compute Engine requires picking a VM size (`n4-standard-4`), managing the OS, and bills every second the VM is running even at 0% CPU.
2. **If a colleague says "let's put a JSON service account key in `.env` on our Compute Engine VM," what should you tell them?**
   - *Answer:* Don't! Attach the Service Account to the VM directly and rely on Google's Metadata Server / Application Default Credentials (ADC) so no static secret exists to leak.
3. **Why is uploading 50 TB into Cloud Storage free, while downloading 50 TB to users on the internet is expensive?**
   - *Answer:* Cloud ingress is free; internet egress carries per-GB bandwidth charges (often ~\$0.08–\$0.12/GB, meaning 50 TB out could cost ~\$4,000–\$6,000!).

[← Back to Roadmap](./README.md) | [Next: Compute Engine & v4 Machines →](./02-compute-engine-and-v4-machines.md)
