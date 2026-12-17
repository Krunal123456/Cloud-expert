# 01 — Compute Engine & v4 Machines (Noob to Expert)

> **Goal of this module:** Master **Google Compute Engine (GCE)** from zero ("what is the cloud & a virtual machine?") all the way to 4th-generation (`v4`) machine families (`N4`, `C4`, `C4A`, `C4D`, `M4`, `X4`, `H4D`, `A4`), Google Titanium, Live Migration, Hyperdisk, Regional MIGs, IAP, Spot VMs, CUDs, and Cloud TPU v4 disambiguation.

[← Back to Roadmap](./README.md) | [Next: Kubernetes & GKE →](./02-kubernetes-gke.md)

---

## Table of Contents
1. [Level 0 (Noob): What Is Compute Engine? (And Essential Cloud Basics)](#level-0-noob-what-is-compute-engine)
2. [Level 1: How GCE Works Under the Hood (Titanium & Live Migration)](#level-1-how-gce-works-under-the-hood)
3. [Level 2: Decoding Machine Types & The "v4" (4-Series) Lineup](#level-2-decoding-machine-types--the-v4-4-series-lineup)
4. [Level 2: TPU v4 vs 4-Series VMs (Crucial Disambiguation!)](#level-2-tpu-v4-vs-4-series-vms)
5. [Level 2: VM Storage — Hyperdisk vs Legacy PD vs Local SSD](#level-2-vm-storage)
6. [Level 2: Production Features — MIGs, Shielded/Confidential, VPC, IAM & IAP](#level-2-production-features)
7. [Level 3 (Expert): Cost Optimization, Discounts & Gotchas](#level-3-expert-cost-optimization-discounts--gotchas)
8. [Level 3 (Expert): Essential `gcloud compute` Commands](#level-3-expert-essential-gcloud-compute-commands)
9. [Level 4: Machine Selection Matrix & Self-Check](#level-4-machine-selection-matrix--self-check)

---

## Level 0 (Noob): What Is Compute Engine?

Imagine Google owns an industrial-scale computer with **256 CPU cores and 2 TB of RAM**. Instead of letting one small program waste that giant machine, Google uses virtualization software (a **hypervisor**) + custom offload chips (**Titanium**) to slice it into isolated mini-computers called **Virtual Machines (VMs)**.

**Google Compute Engine (GCE)** is where you rent those VMs over the internet:
- You pick the **Operating System** (Debian, Ubuntu, RHEL, Rocky Linux, Windows Server, Container-Optimized OS).
- You pick the **CPU + RAM shape** (from 0.25 vCPU up to 1,920 vCPUs & 32 TB RAM!).
- You attach **network disks** (**Hyperdisk**) and get full root/admin control.

### 30-Second Cloud Foundations Needed for GCE
Before launching your first VM, remember four GCP building blocks:
1. **Project:** The billing, quota, IAM, and API boundary — every VM, disk, cluster, bucket, dataset, and model belongs to one Project.
2. **Regions vs. Zones:** A **Region** (e.g., `us-central1` in Iowa, `europe-west1` in Belgium, `asia-south1` in Mumbai) contains 3+ isolated data centers called **Zones** (`us-central1-a`, `us-central1-b`, `us-central1-c`). A single VM lives in **one Zone**; spread VMs across zones with a Regional Managed Instance Group for high availability.
3. **VPC (Virtual Private Cloud):** In GCP, a VPC is **global** across all regions, while **subnets** inside it are **regional** (spanning all zones in that region). VMs in `us-central1-a` and `europe-west1-b` inside the same VPC talk over private RFC1918 IPs natively!
4. **IAM & Service Accounts:** Never store static JSON key files on a VM! Attach a **Service Account** directly to the VM so GCP's Metadata Server hands out short-lived credentials automatically.

**When to choose Compute Engine vs. Kubernetes (GKE)?**
- Pick **Compute Engine** when you need full OS/kernel control, legacy stateful apps, giant single-node RAM (SAP HANA `M4`/`X4`), custom license pinning, or simple long-running VMs.
- Pick **Kubernetes (GKE)** when running containerized microservices that need automated rolling updates, self-healing pods, service discovery, and bin-packed autoscaling.

---

## Level 1: How GCE Works Under the Hood

![Sketch: How Compute Engine Works — Host Slicing, Titanium & Live Migration](./app/sketches/01-gce-hypervisor-titanium.svg)

### Two Superpowers That Make GCE Stand Out
1. **Google Titanium (The 4th-Gen Secret Sauce):**
   - On older cloud VMs, the main CPU had to burn 10–20% of its cycles handling virtual networking packets, TLS/disk encryption, and storage I/O.
   - Across the **4th-gen (`N4`, `C4`, `C4A`, `C4D`, `M4`, `X4`)** lineup, Google offloads networking, security, and **Hyperdisk** storage I/O onto dedicated **Titanium** silicon cards. Result: your vCPUs spend nearly 100% of their cycles running *your* application, with minimal jitter.
2. **Live Migration (Zero-Downtime Host Maintenance):**
   - When Google needs to patch host firmware or replace aging hardware, GCE **freezes-and-streams your VM's live RAM state** over Google's internal network to a healthy host in milliseconds — **your VM never reboots!** *(Exceptions: GPU VMs, TPU VMs, Spot VMs, and certain ultra-large bare-metal shapes terminate or restart instead of live-migrating.)*

---

## Level 2: Decoding Machine Types & The "v4" (4-Series) Lineup

### How to Read Any GCE Machine Name
Format: `<series>-<profile>-<vcpus>`

- `n4-standard-8` → Series **N4** (General Purpose Gen 4), **standard** (4 GiB RAM per vCPU), **8 vCPUs** = **32 GiB RAM**.
- `c4-highcpu-16` → Series **C4** (Compute-Optimized Gen 4), **highcpu** (2 GiB RAM per vCPU), **16 vCPUs** = **32 GiB RAM**.
- `c4a-highmem-4` → Series **C4A** (Axion ARM Gen 4), **highmem** (8 GiB RAM per vCPU), **4 vCPUs** = **32 GiB RAM**.
- `n4-custom-6-20480` → Custom **N4** shape with **6 vCPUs** and **20 GiB** RAM (stop paying for unused RAM!).

![Sketch: Decoding Compute Engine v4 (4-Series) vs Cloud TPU v4](./app/sketches/01-gce-v4-family-map.svg)

### Complete Guide to Every Machine Family

| Family | Category | CPU / Silicon | RAM per vCPU / Scale | Key Superpowers & Best Use Cases |
| :--- | :--- | :--- | :--- | :--- |
| **`E2`** | Budget (Gen 2) | Shared / Dedicated Intel or AMD | 0.5–8 GiB/vCPU (up to 32 vCPU) | Lowest cost for dev/test, tiny web servers, and `e2-micro` Free Tier. Uses legacy Persistent Disk. |
| **`N4`** (`N4A`, `N4D`) | **General Purpose v4** | 5th-Gen Intel Xeon (*Emerald Rapids*) / Axion (`N4A`) / AMD (`N4D`) + Titanium | 2 / 4 / 8 GiB + **Custom shapes** | Default modern production workhorse! Replaces `N2` for web backends, microservices, CI/CD, standard DBs. |
| **`C4`** | **Compute-Optimized v4 (Intel)** | 5th-Gen Intel Xeon + Titanium | Up to **192 vCPUs**, **1.5 TB DDR5**, up to 200–400 Gbps (`C4N`) | Consistent, ultra-low-latency CPU performance for APIs, Postgres/MySQL, Redis, game servers, ad tech. |
| **`C4A`** | **ARM Compute-Optimized v4** | **Google Axion** (Custom Arm Neoverse V2) + Titanium | 2 / 4 / 8 GiB/vCPU | **Best price-performance** for modern Linux/Docker apps compiled for `arm64` (Go, Python, Node, Java, Rust). |
| **`C4D`** | **AMD Compute-Optimized v4** | 5th-Gen AMD EPYC (*Turin*) + Titanium | ~3.875 GiB/vCPU, high core density | Multi-threaded enterprise apps, media encoding, CPU-based ML inference, high-concurrency web tiers. |
| **`M4`** | **Memory-Optimized v4** | High-density Intel + Titanium | **248 GiB – 6 TB RAM** | Large in-memory databases (Redis Enterprise, mid-to-large SAP HANA, big caching layers). |
| **`X4`** | **Ultra Memory v4** | Enterprise scale-up architecture | **6 TB – 32 TB RAM** (up to 1,920 vCPUs!) | Giant mission-critical SAP HANA / in-memory ERP databases that cannot be sharded horizontally. |
| **`H4D`** | **HPC v4** | AMD Turin + Cloud RDMA | High mem bandwidth + RDMA (~200 Gbps) | Tightly coupled MPI jobs: weather modeling, crash simulation, CFD, genomics. |
| **`A4` / `A4X`** | **AI GPU v4** | Intel/ARM host + **NVIDIA Blackwell B200 / GB200** | 8× B200 (~180–192 GB HBM3e each), NVLink 5 | Frontier LLM training, multi-node distributed training, ultra-high-throughput CUDA serving. |

### Critical 4-Series Gotchas
1. **Hyperdisk Only:** `N4`, `C4`, `C4A`, `C4D`, `M4`, `X4` **require Hyperdisk** (`hyperdisk-balanced`, `hyperdisk-extreme`, etc.). Legacy Persistent Disk (`pd-ssd`, `pd-balanced`) is rejected!
2. **No Automatic SUDs:** 4-series families do **not** get automatic Sustained Use Discounts (`SUD`s only apply to legacy `N1`, `N2`, `N2D`, `C2`). Use **Flexible CUDs**, **Resource CUDs**, or **Spot VMs**.
3. **ARM64 Image Compatibility (`C4A`):** Runs `linux/arm64`, not `x86_64` — always pick `debian-12-arm64` (or multi-arch Docker images).

---

## Level 2: TPU v4 vs 4-Series VMs

Beginners often hear **"v4"** in GCP and confuse **Compute Engine 4-series CPU VMs** with **Cloud TPU v4**.

| Concept | 4-Series GCE VMs (`N4`, `C4`, `M4`, `X4`) | Cloud TPU `v4` (`v5e`, `v5p`, `v6e` Trillium, `7x` Ironwood) |
| :--- | :--- | :--- |
| **What is it?** | General/compute/memory **CPU** virtual machines | Custom Google **AI ASIC chips** (Tensor Processing Units) |
| **Architecture** | x86 or ARM CPU cores + DDR5 RAM | Systolic-array **MXUs** + High Bandwidth Memory (**HBM** — 32 GiB on v4, up to 192 GiB on Ironwood) |
| **Scale** | 1 to 1,920 vCPUs per VM | Optical Circuit Switch **Pods** up to **4,096–9,216 chips** |
| **Software** | Anything (Linux, Windows, Docker, Postgres, Java) | **JAX, PyTorch/XLA, TensorFlow** (XLA-compiled — no arbitrary CUDA) |

---

## Level 2: VM Storage

![Sketch: Compute Engine Disks — Hyperdisk vs Legacy PD vs Local SSD](./app/sketches/01-gce-hyperdisk-vs-local-ssd.svg)

1. **Hyperdisk (Modern Standard — Required on v4):**
   - Decouples **Capacity (GB)**, **IOPS**, and **Throughput (MB/s)** into 3 independent dials that can be tuned live with zero downtime!
   - Tiers: `hyperdisk-balanced` (boot & general DBs), `hyperdisk-extreme` (massive IOPS for SAP/Oracle), `hyperdisk-throughput` (Kafka/analytics scratch), `hyperdisk-ml` (read-only-many high-throughput AI data/weights).
2. **Legacy Persistent Disk (`pd-*`) — Gen 1–3 (`E2`, `N1`, `N2`, `C2`):**
   - Performance scales with disk capacity. Supports **Regional Persistent Disk** (synchronous 2-zone replication, RPO = 0).
3. **Local SSD (Ephemeral NVMe):**
   - Physically soldered inside the host server for sub-ms latency & millions of IOPS — **PERMANENTLY WIPED if the VM stops, crashes, or gets preempted!** Use only for temporary scratch or replicated NoSQL/Kafka caches.

---

## Level 2: Production Features

![Sketch: Production Compute Engine Blueprint — Private MIG + IAP + Cloud NAT](./app/sketches/01-gce-migs-spot-iap.svg)

1. **Images vs. Snapshots vs. Machine Images:**
   - **OS Image:** Bootable OS template (Debian/Ubuntu or golden image).
   - **Disk Snapshot:** Incremental backup of a single disk stored cheaply in Cloud Storage (supports cross-region restore).
   - **Machine Image:** Captures an entire VM (all disks + metadata + network/IAM config) in one resource.
2. **Instance Templates & Regional Managed Instance Groups (MIGs):**
   - **Instance Template:** Immutable blueprint (machine type, Hyperdisk, startup script, service account).
   - **Regional MIG:** Manages a fleet across 3 zones with **auto-healing** (health check fails → replaces VM), **autoscaling** (CPU / Load Balancer RPS), and **zero-downtime rolling updates**.
3. **Zero-Public-IP Security (IAP + Cloud NAT + Firewall Rules):**
   - Launch VMs with `--no-address` (zero external IP!).
   - Attach **Cloud NAT** so private VMs can safely download OS updates outbound while blocking unsolicited inbound internet traffic.
   - Use **Identity-Aware Proxy (`--tunnel-through-iap`)** + **OS Login** (IAM-managed SSH) so engineers connect securely without opening port 22 to `0.0.0.0/0`!
   - Prefer **Service Account-based firewall rules** over network tags for clean zero-trust segmentation.
4. **Shielded VMs & Confidential VMs:**
   - **Shielded VM** (default): vTPM + Secure Boot + integrity monitoring blocks rootkits.
   - **Confidential VM** (AMD SEV / Intel TDX): Encrypts VM **RAM in hardware** while running!

---

## Level 3 (Expert): Cost Optimization, Discounts & Gotchas

### Exact Pricing Mechanics (Benchmark: `us-central1` Linux On-Demand)
- `n4-standard-8` (8 vCPU, 32 GiB RAM): **~\$0.36–\$0.39/hr** (~\$265–\$285/mo 24/7 before discounts).
- `c4-standard-8` (8 vCPU, 30 GiB RAM): **~\$0.395/hr** (~\$288/mo 24/7).
- Billed **per second** after a **1-minute minimum** per boot.

### 5 Rules to Cut GCE Bills by 40–80%
1. **Stop Dev VMs Overnight (Instance Schedules):** A `TERMINATED` VM charges **\$0 for CPU/RAM** (attached Hyperdisks and static IPs still bill!). Scheduling 8 AM–7 PM weekdays cuts CPU/RAM cost ~70%.
2. **Use Custom Shapes & Rightsizing:** Need 8 vCPUs and 12 GB RAM? Don't pay for `n4-standard-8` (32 GB); pick `n4-highcpu-8` or `n4-custom`.
3. **Commit with Flexible or Resource CUDs:**
   - **Compute Flexible CUD (Spend-based):** ~28% (1-yr) / ~46% (3-yr) off across `N4`, `C4`, `C4A`, `C4D`, `C3`, `N2`, and **even GKE nodes**!
   - **Resource-based CUD:** Up to ~37% (1-yr) / ~55%+ (3-yr) off when committed to a specific family + region.
4. **Use Spot VMs (60–91% Discount):** Flat, predictable discounted rate for fault-tolerant workers/batch jobs; pair with a **shutdown script** to gracefully handle the 30-second preemption warning.
5. **Kill Orphan Disks, Snapshots & Unused Static IPs:** Always set `auto-delete=yes` on temporary boot disks and audit unattached static external IPs (which bill while idle!).

---

## Level 3 (Expert): Essential `gcloud compute` Commands

```bash
# 1. Create a private N4 VM with Hyperdisk Balanced & zero external IP
gcloud compute instances create web-node-1 \
  --zone=us-central1-a \
  --machine-type=n4-standard-4 \
  --create-disk=auto-delete=yes,boot=yes,device-name=boot,image-family=debian-12,image-project=debian-cloud,size=30,type=hyperdisk-balanced \
  --no-address \
  --service-account=app-runtime@my-project.iam.gserviceaccount.com \
  --scopes=cloud-platform \
  --shielded-secure-boot

# 2. Create an ARM64 Axion (C4A) Spot VM for ultra-cheap batch workers
gcloud compute instances create batch-worker-1 \
  --zone=us-central1-a \
  --machine-type=c4a-standard-4 \
  --create-disk=auto-delete=yes,boot=yes,image-family=debian-12-arm64,image-project=debian-cloud,size=30,type=hyperdisk-balanced \
  --provisioning-model=SPOT \
  --instance-termination-action=DELETE \
  --no-address

# 3. Allow Identity-Aware Proxy (IAP) SSH & connect with zero public IP
gcloud compute firewall-rules create allow-ssh-from-iap \
  --network=default --direction=INGRESS --action=ALLOW --rules=tcp:22 --source-ranges=35.235.240.0/20
gcloud compute ssh web-node-1 --zone=us-central1-a --tunnel-through-iap

# 4. Resize Hyperdisk IOPS & throughput live with zero downtime
gcloud compute disks update my-db-disk \
  --zone=us-central1-a --provisioned-iops=15000 --provisioned-throughput=600

# 5. Stop or delete cleanly
gcloud compute instances stop web-node-1 --zone=us-central1-a
gcloud compute instances delete web-node-1 --zone=us-central1-a
```

---

## Level 4: Machine Selection Matrix & Self-Check

| If Your Workload Is... | Pick This Family | Why |
| :--- | :--- | :--- |
| Cheapest dev/test / tiny low-CPU site | `E2` (`e2-micro` free tier) | Lowest cost + shared-core option |
| Modern web backend, API, general enterprise app | **`N4`** (or **`C4A`** if `arm64`-ready) | Titanium + Hyperdisk + custom shapes (`C4A` wins price/perf!) |
| Latency-sensitive DB, Redis, game server | **`C4`** / **`C4D`** | Fast Intel Emerald Rapids / AMD Turin per-core speed |
| Large in-memory DB (250 GB – 6 TB RAM) | **`M4`** | High RAM-to-vCPU density + Hyperdisk Extreme |
| Giant SAP HANA / 6 TB – 32 TB RAM | **`X4`** | Extreme single-node memory scale |
| MPI / CFD / Weather HPC | **`H4D`** | AMD Turin + Cloud RDMA low-latency networking |
| LLM training / heavy multi-GPU CUDA | **`A4` / `A4X`** (or **Cloud TPU**) | Blackwell B200 GPUs or systolic-array TPU Pods |

### Quick Self-Check
1. **You spin up an `n4-standard-8` VM and try to attach a `pd-ssd` disk. Why does GCP reject it?**
   - *Answer:* 4-series VMs (`N4`, `C4`, `C4A`, `C4D`, `M4`, `X4`) require **Hyperdisk** (e.g., `hyperdisk-balanced`), not legacy Persistent Disk (`pd-ssd`).
2. **You run an `n4-standard-8` VM 24/7 all month with no CUD. Do you get an automatic Sustained Use Discount?**
   - *Answer:* No! Automatic SUDs only apply to legacy families (`N1`, `N2`, `N2D`, `C2`). Use a **Compute Flexible CUD** or **Resource CUD**.
3. **What is the difference between `C4` and `Cloud TPU v4`?**
   - *Answer:* `C4` is a general compute-optimized x86 CPU VM family; `TPU v4` is Google's custom AI matrix ASIC programmed via JAX/PyTorch-XLA.

[← Back to Roadmap](./README.md) | [Next: Kubernetes & GKE →](./02-kubernetes-gke.md)
