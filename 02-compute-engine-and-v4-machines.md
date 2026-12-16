# 02 — Compute Engine & v4 (4th-Gen) Machine Types (Noob to Expert)

> **Goal of this module:** Master Google Compute Engine (GCE) from "what is a virtual machine?" all the way to 4th-generation machine families (`N4`, `C4`, `C4A`, `C4D`, `M4`, `X4`, `H4D`, `A4`), Google Titanium, Hyperdisk, Spot VMs, CUDs, and Cloud TPU v4 disambiguation.

[← Previous: Foundations & Serverless](./01-foundations-and-serverless.md) | [Back to Roadmap](./README.md) | [Next: Cloud Storage →](./03-cloud-storage-deep-dive.md)

---

## Table of Contents
1. [Level 0 (Noob): What Is Compute Engine?](#level-0-noob-what-is-compute-engine)
2. [Level 1: How GCE Works Under the Hood (Titanium & Live Migration)](#level-1-how-gce-works-under-the-hood)
3. [Level 2: Decoding Machine Type Names & The "v4" (4-Series) Lineup](#level-2-decoding-machine-type-names--the-v4-4-series-lineup)
4. [Level 2: TPU v4 vs 4-Series VMs (Crucial Disambiguation!)](#level-2-tpu-v4-vs-4-series-vms)
5. [Level 2: Storage for VMs — Hyperdisk vs Persistent Disk vs Local SSD](#level-2-storage-for-vms)
6. [Level 2: Every Core GCE Feature Explained](#level-2-every-core-gce-feature-explained)
7. [Level 3 (Expert): Cost Optimization, Discounts & Gotchas](#level-3-expert-cost-optimization-discounts--gotchas)
8. [Level 3 (Expert): Essential `gcloud compute` Commands](#level-3-expert-essential-gcloud-compute-commands)
9. [Level 4: Machine Selection Matrix & Self-Check](#level-4-machine-selection-matrix--self-check)

---

## Level 0 (Noob): What Is Compute Engine?

Imagine a massive, ultra-powerful physical server inside a Google data center with 256 CPU cores and 2 TB of RAM. Google uses virtualization software (a **hypervisor** + custom hardware called **Titanium**) to slice that giant computer into isolated mini-computers called **Virtual Machines (VMs)**.

**Google Compute Engine (GCE)** is the service where you rent those VMs.
- You choose the **operating system** (Ubuntu, Debian, RHEL, Windows Server, Rocky Linux, Container-Optimized OS).
- You choose the **size** (e.g., 2 CPUs + 8 GB RAM, or 192 CPUs + 1.5 TB RAM).
- You choose the **disk** (like an SSD hard drive attached over Google's network).
- You get full root/admin control — you can install Docker, databases, custom C++ binaries, anything!

**When should a noob use Compute Engine vs Cloud Run / GKE?**
- Use **Compute Engine** when you need full OS control, legacy lift-and-shift software, custom kernels, specific GPUs/huge RAM (e.g., SAP HANA), licensing pinned to physical cores, or predictable 24/7 steady loads.
- Do **NOT** use Compute Engine just to host a simple stateless REST API or Python script — **Cloud Run** is far simpler and scales to zero.

---

## Level 1: How GCE Works Under the Hood

```mermaid
flowchart TB
    User["Your VM: e.g. n4-standard-8\nOS + App"] --> Hypervisor["KVM-based Hypervisor\nCPU + RAM isolation"]
    Hypervisor --> Titanium["Google Titanium Offload Silicon\nHandles Networking, Storage I/O, Encryption"]
    Titanium --> Network["Jupiter Fabric\nUp to 200-400 Gbps"]
    Titanium --> Storage["Colossus / Hyperdisk Block Storage\nDecoupled IOPS & Throughput"]
```

### Two Superpowers That Make GCE Unique
1. **Google Titanium (4th-Gen Secret Sauce):**
   - In older VMs, the main CPU had to waste 10–20% of its cycles handling virtualized networking packets, disk encryption, and storage I/O.
   - Starting in 3rd-gen (`C3`) and perfected across the **4th-gen (`N4`, `C4`, `C4A`, `C4D`, `M4`, `X4`)** lineup, Google offloads networking, security, and **Hyperdisk** storage processing onto dedicated **Titanium** hardware cards/chips. Result: your vCPUs spend nearly 100% of their time running *your* code, with much lower network/disk jitter.
2. **Live Migration (Zero-Downtime Maintenance):**
   - Normally, when a cloud provider needs to patch host firmware or replace failing hardware, they reboot your VM (downtime!).
   - GCE **Live Migration** freezes-and-streams your VM's live RAM state over Google's ultra-fast network to a healthy host machine in milliseconds — **your VM stays running without rebooting!** *(Exception: GPU VMs, TPU VMs, Spot VMs, and certain ultra-large bare-metal instances terminate or restart instead of live-migrating.)*

---

## Level 2: Decoding Machine Type Names & The "v4" (4-Series) Lineup

### How to Read Any GCE Machine Name
Format: `<series>-<profile>-<vcpus>` (plus optional suffix like `-lssd` for Local SSD).

Examples:
- `n4-standard-8` → Series **N4** (General Purpose Gen 4), **standard** (4 GiB RAM per vCPU), **8 vCPUs** = 32 GiB RAM.
- `c4-highcpu-16` → Series **C4** (Compute-Optimized Gen 4), **highcpu** (2 GiB RAM per vCPU), **16 vCPUs** = 32 GiB RAM.
- `c4a-highmem-4` → Series **C4A** (Axion ARM Gen 4), **highmem** (8 GiB RAM per vCPU), **4 vCPUs** = 32 GiB RAM.
- `n4-custom-6-20480` → Custom **N4** shape with **6 vCPUs** and **20 GiB** RAM (avoid paying for unused RAM!).

### Why Does GCP Have Generation Numbers (2 → 3 → 4)?
- **Gen 1 (`N1`) / Gen 2 (`E2`, `N2`, `N2D`, `C2`, `C2D`, `M2`):** Older Intel Skylake/Cascade Lake/Ice Lake or AMD Rome/Milan chips. Still widely used, and `N1/N2/N2D/C2` still receive automatic Sustained Use Discounts, while `E2` is the cheapest budget shared-core/light-workload family.
- **Gen 3 (`C3`, `C3D`, `M3`):** First generation with Google Titanium offload + Hyperdisk + DDR5.
- **Gen 4 / "v4" (`N4`, `C4`, `C4A`, `C4D`, `M4`, `X4`, `H4D`, `A4`):** Google's modern flagship lineup combining 5th-Gen Intel Xeon (Emerald Rapids), 5th-Gen AMD EPYC (Turin), or custom Google Axion ARM64 processors with next-gen Titanium and Hyperdisk.

---

### Complete Guide to Every 4-Series ("v4") Machine Family

| Family | Category | CPU / Silicon | RAM per vCPU / Scale | Key Superpowers & Best Use Cases |
| :--- | :--- | :--- | :--- | :--- |
| **`N4`** (also `N4A`, `N4D`) | **General Purpose** | 5th Gen Intel Xeon (*Emerald Rapids*) + Titanium (`N4A`=Axion, `N4D`=AMD) | 2 / 4 / 8 GiB per vCPU (`highcpu`, `standard`, `highmem`) + Custom shapes | Default modern workhorse! Replaces `N2` for web backends, microservices, CI/CD, standard DBs. Better TCO + Hyperdisk Balanced. |
| **`C4`** | **Compute-Optimized** | 5th Gen Intel Xeon (*Emerald Rapids*) + Titanium | Up to **192 vCPUs**, **1.5 TB DDR5**, up to 200 Gbps Tier_1 network (with `C4N` reaching 400 Gbps) | Consistent, ultra-low-latency CPU speed. Great for high-traffic web/API tiers, Postgres/MySQL, Redis, game servers, ad tech. |
| **`C4A`** | **ARM Compute-Optimized** | **Google Axion** (Custom Arm Neoverse V2) + Titanium | `highcpu` (2 GiB), `standard` (4 GiB), `highmem` (8 GiB) | **Best price-performance** for cloud-native Linux/Docker apps! Ideal if your Go/Python/Node/Java/Rust containers compile for `arm64`. |
| **`C4D`** | **AMD Compute-Optimized** | 5th Gen AMD EPYC (*Turin*) + Titanium | ~3.875 GiB per vCPU, very high core density | Heavy multi-threaded workloads, media encoding, CPU-based ML inference, enterprise web/DB clusters. |
| **`M4`** (and `M4N`) | **Memory-Optimized** | High-density Intel + Titanium | **248 GiB up to 6 TB RAM** | Large in-memory databases (SAP HANA, Redis Enterprise), huge analytics engines that need massive RAM without 32 TB scale. |
| **`X4`** | **Ultra Memory-Optimized** | Enterprise scale-up architecture | **6 TB up to 32 TB RAM** (up to 1,920 vCPUs on top shapes!) | Mission-critical hyper-scale SAP HANA, massive in-memory ERP/OLAP databases that cannot be sharded across smaller nodes. |
| **`H4D`** | **High-Performance Computing (HPC)** | AMD EPYC Turin + RDMA / Titanium | High memory bandwidth + Cloud RDMA (up to ~200 Gbps low-latency) | Tightly coupled MPI jobs: weather modeling, CFD, crash simulation, computational chemistry, genomics. |
| **`A4` / `A4X`** | **Accelerator-Optimized (AI)** | Intel/ARM host + **NVIDIA Blackwell (B200 / GB200)** GPUs | 8x B200 GPUs per node (~180–192 GB HBM3e each), NVLink 5, Hyperdisk ML | Frontier LLM training, multi-node distributed AI training, ultra-high-throughput LLM inference. |

### Key Gotchas on 4-Series Machines
1. **Disk Compatibility:** `N4`, `C4`, `C4A`, `C4D`, `M4`, `X4` **require Hyperdisk** (e.g., `hyperdisk-balanced`) — legacy Persistent Disk (`pd-standard`, `pd-ssd`, `pd-balanced`) is **NOT** supported as boot/data disks on 4-series VMs!
2. **No Automatic SUDs:** `N4`, `C4`, `C4A`, `C4D` do **not** get automatic Sustained Use Discounts. To get discounts, use **Compute Flexible CUDs**, **Resource CUDs**, or **Spot VMs**.
3. **ARM Compatibility (`C4A`):** `C4A` runs `arm64` (aarch64), not `x86_64`. Windows Server and old x86-only binaries won't run natively without rebuilding images for multi-arch (`linux/arm64`).
4. **Tier_1 Networking:** High network throughput (e.g., 100–200+ Gbps) requires explicitly enabling `TIER_1` per-VM networking (extra fee) and large vCPU shapes.

---

## Level 2: TPU v4 vs 4-Series VMs

Beginners often hear **"v4"** in GCP and confuse **Compute Engine 4-series CPU VMs** with **Cloud TPU v4**. Here is the exact difference:

| Concept | 4-Series GCE VMs (`N4`, `C4`, `M4`, `X4`) | Cloud TPU `v4` (and `v5e`, `v5p`, `v6e` Trillium, `TPU7x` Ironwood) |
| :--- | :--- | :--- |
| **What is it?** | General/compute/memory-optimized **CPU** virtual machines | Custom Google **AI ASIC chips** (Tensor Processing Units) designed specifically for matrix multiplication |
| **Core Architecture** | x86 or ARM CPU cores + DDR5 RAM | Systolic array **MXUs** + High Bandwidth Memory (**HBM** — TPU v4 has 32 GiB HBM2 & ~275 TFLOPS BF16 per chip) |
| **Pod / Scale** | Individual VMs (1 to 1,920 vCPUs) | Connected via Optical Circuit Switches (OCS) into **Pods** up to **4,096 chips** (TPU v4) or **9,216 chips** (Ironwood) |
| **Software Stack** | Anything (Linux, Windows, Docker, Postgres, Java) | **JAX, PyTorch/XLA, TensorFlow** (compiled via XLA — cannot run arbitrary CUDA kernels) |
| **When to use** | Web apps, databases, APIs, microservices, SAP, general compute | Training/serving large Transformers, LLMs, diffusion models at best price-performance in GCP |

---

## Level 2: Storage for VMs

A Compute Engine VM is stateless compute unless you attach storage. You have 3 main options (plus Cloud Storage over the network):

### 1. Hyperdisk (The Modern Standard — Required for v4 Machines)
Instead of forcing you to buy a giant 10 TB disk just to get high speed (like old disks did), **Hyperdisk decouples Capacity, IOPS, and Throughput** — you tune each knob independently!
- **Hyperdisk Balanced:** Default choice for boot disks, enterprise apps, and general DBs. Dynamically tune IOPS & MB/s.
- **Hyperdisk Extreme:** Ultra-high IOPS (hundreds of thousands of IOPS per disk) for Oracle, SQL Server, SAP HANA.
- **Hyperdisk Throughput:** High sequential MB/s for Kafka, HDFS, analytics scratch, backups.
- **Hyperdisk ML:** Read-only-many high-throughput disk designed to feed weights/datasets into dozens of GPU/TPU VMs simultaneously.

### 2. Legacy Persistent Disk (PD) — For Gen 1–3 (`E2`, `N1`, `N2`, `C2`)
- `pd-standard` (HDD — cheap, slow, avoid for OS/DBs), `pd-balanced` (cost-effective SSD), `pd-ssd` (fast SSD), `pd-extreme`.
- **Regional Persistent Disk:** Synchronously replicates writes across **two zones** in the same region (RPO = 0) for HA databases!

### 3. Local SSD
- Physically soldered NVMe drives inside the host server.
- **Insane speed** (sub-millisecond latency, millions of IOPS), **ephemeral** (data is **PERMANENTLY LOST** if the VM stops, crashes, or gets preempted!).
- Use only for temporary scratch space, caching, Kafka/Cassandra with replication, or ML training checkpoints mirrored elsewhere.

---

## Level 2: Every Core GCE Feature Explained

1. **Images vs. Snapshots vs. Machine Images:**
   - **OS Image:** Bootable OS template (public Ubuntu/Debian or your own custom golden image).
   - **Disk Snapshot:** Incremental backup of a single disk stored in Cloud Storage (cheap, cross-region restore).
   - **Machine Image:** Captures *everything* about a VM (all attached disks + metadata + network/IAM config) in one snapshot.
2. **Instance Templates & Managed Instance Groups (MIGs):**
   - **Instance Template:** Blueprint defining machine type, OS image, startup script, and service account.
   - **MIG:** Fleet of identical VMs created from a template. Gives you:
     - **Auto-healing** (health check fails → recreates VM automatically).
     - **Autoscaling** (scale 2 → 50 VMs based on CPU, HTTP load balancer utilization, or Pub/Sub queue depth).
     - **Regional spreading** (automatically balances VMs across 3 zones!).
     - **Zero-downtime rolling updates**.
3. **Shielded VMs & Confidential VMs:**
   - **Shielded VM** (on by default): Virtual TPM + Secure Boot + integrity monitoring to block rootkits/bootkits.
   - **Confidential VM** (AMD SEV / Intel TDX): Encrypts your VM's **RAM in hardware** while running, so even a hypervisor admin or physical memory dump sees only ciphertext!
4. **Startup & Shutdown Scripts:**
   - Run bash/PowerShell automatically when a VM boots or receives a 30-second Spot preemption warning (great for gracefully draining connections!).
5. **OS Login & IAP Tunneling:**
   - **OS Login:** Ties Linux SSH users/sudo rights directly to Google IAM instead of messy `authorized_keys` metadata lists.
   - **IAP (`--tunnel-through-iap`):** SSH/RDP securely into VMs that have **zero external public IP**.

---

## Level 3 (Expert): Cost Optimization, Discounts & Gotchas

### Exact Pricing Mechanics (Benchmark: `us-central1` Linux On-Demand)
- `n4-standard-8` (8 vCPU, 32 GiB RAM): **~\$0.36–\$0.39 / hour** (~\$265–\$285 / month 24/7 before discounts).
- `c4-standard-8` (8 vCPU, 30 GiB RAM): **~\$0.395 / hour** (~\$288 / month 24/7).
- **Per-second billing** after a **1-minute minimum** per boot (Note: some Windows/premium OS licenses bill per minute or hour minimums).

### The 5 Rules to Cut Your GCE Bill by 40–80%
1. **Stop Paying for Idle Dev VMs:** Stopped (`TERMINATED`) VMs charge **\$0 for CPU and RAM**, though you still pay for attached **Hyperdisk/PD storage** and reserved static external IPs! Use **Instance Schedules** to auto-stop dev VMs at 7 PM and start at 8 AM (cuts 70% off!).
2. **Use Custom Shapes & Rightsizing:** If a workload needs 8 vCPUs and only 12 GB RAM, don't buy `n4-standard-8` (32 GB RAM) — use a custom `N4` shape or `highcpu` (16 GB) and check GCP **Recommender** rightsizing alerts.
3. **Commit with Flexible CUDs (1-yr / 3-yr):** Never pay On-Demand for steady 24/7 production VMs. Compute Flexible CUDs give ~28% (1-yr) to ~46%+ (3-yr) without locking you to one exact `N4` vs `C4` size; Resource CUDs go even deeper (up to ~37% 1-yr / ~55%+ 3-yr).
4. **Use Spot VMs for Fault-Tolerant Batch/Stateless Workers:** 60–91% cheaper than On-Demand! Pair Spot VMs with a MIG + shutdown script + fallback to On-Demand.
5. **Avoid Unnecessary Public IPs & Cross-Zone Chatter:** External static IPs (even unused!) cost money; keep VMs private behind Cloud NAT / Load Balancers + IAP. Keep tightly coupled app-to-DB calls in the same zone if ultra-chatty (weighing HA vs \$0.01/GB cross-zone fees).

---

## Level 3 (Expert): Essential `gcloud compute` Commands

```bash
# 1. Create a private N4 VM with Hyperdisk Balanced & no external public IP
gcloud compute instances create web-node-1 \
  --zone=us-central1-a \
  --machine-type=n4-standard-4 \
  --create-disk=auto-delete=yes,boot=yes,device-name=boot,image-family=debian-12,image-project=debian-cloud,size=30,type=hyperdisk-balanced \
  --no-address \
  --service-account=app-runtime@my-project.iam.gserviceaccount.com \
  --scopes=cloud-platform \
  --shielded-secure-boot

# 2. Create a Spot VM for cheap batch processing
gcloud compute instances create batch-worker-1 \
  --zone=us-central1-a \
  --machine-type=c4a-standard-4 \
  --provisioning-model=SPOT \
  --instance-termination-action=DELETE \
  --no-address

# 3. SSH securely into a private VM (zero public IP!) via Identity-Aware Proxy
gcloud compute ssh web-node-1 --zone=us-central1-a --tunnel-through-iap

# 4. Resize a Hyperdisk's IOPS dynamically without downtime
gcloud compute disks update my-db-disk \
  --zone=us-central1-a \
  --provisioned-iops=15000 \
  --provisioned-throughput=600

# 5. Stop & delete VMs cleanly
gcloud compute instances stop web-node-1 --zone=us-central1-a
gcloud compute instances delete web-node-1 --zone=us-central1-a
```

---

## Level 4: Machine Selection Matrix & Self-Check

| If Your Workload Is... | Pick This Family | Why |
| :--- | :--- | :--- |
| Cheapest dev/test / tiny low-CPU site | `E2` (e.g. `e2-micro` free tier, `e2-small`) | Lowest cost; shared-core option |
| Standard modern web app, API, microservices | **`N4`** (or **`C4A`** if ARM-ready!) | Best modern balance + Titanium + Hyperdisk (`C4A` wins price/perf!) |
| High-frequency DB, gaming, latency-sensitive compute | **`C4`** / **`C4D`** | Fast per-core Intel Emerald Rapids / AMD Turin |
| Large in-memory DB (250 GB – 6 TB RAM) | **`M4`** | High RAM-to-vCPU ratio |
| Giant SAP HANA / 6 TB – 32 TB RAM | **`X4`** | Extreme single-node memory ceiling |
| Tightly coupled MPI / scientific simulation | **`H4D`** | Cloud RDMA networking |
| LLM training / heavy multi-GPU AI | **`A4` / `A4X`** (or **Cloud TPU v5p / Trillium / Ironwood**) | B200 GPUs or systolic-array TPU Pods |

### Quick Self-Check
1. **You spin up an `n4-standard-8` VM and try to attach a `pd-ssd` disk. Why does it fail?**
   - *Answer:* 4-series families (`N4`, `C4`, `C4A`, `C4D`, `M4`, `X4`) require **Hyperdisk** (e.g., `hyperdisk-balanced`), not legacy Persistent Disk (`pd-ssd`).
2. **You run an `n4-standard-8` VM 24/7 all month with no CUD. Do you get an automatic Sustained Use Discount?**
   - *Answer:* No! SUDs only apply to legacy families (`N1`, `N2`, `N2D`, `C2`). Use a Compute Flexible or Resource CUD for `N4`.
3. **What is the difference between `C4` and `TPU v4`?**
   - *Answer:* `C4` is a general compute-optimized x86 CPU VM family; `TPU v4` is Google's custom AI matrix-multiplication accelerator (ASIC) programmed via JAX/PyTorch-XLA.

[← Previous: Foundations & Serverless](./01-foundations-and-serverless.md) | [Back to Roadmap](./README.md) | [Next: Cloud Storage Deep Dive →](./03-cloud-storage-deep-dive.md)
