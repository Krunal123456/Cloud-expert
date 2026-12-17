window.GCP_INTERACTIVE_DATA = {
  machines: [
    {
      series: "E2",
      category: "Budget / Shared",
      arch: "x86 (Intel/AMD)",
      ramPerVcpu: "0.5 - 8 GiB",
      maxScale: "32 vCPU / 128 GB",
      disk: "Persistent Disk (pd-*)",
      sud: "No",
      cud: "Flex / Resource CUD",
      bestFor: "Dev/test, tiny web servers, e2-micro Always-Free tier",
      layman: "The economy hatchback — cheapest ride for light everyday errands."
    },
    {
      series: "N4",
      category: "General Purpose v4",
      arch: "x86 Intel Emerald Rapids (N4A=Axion, N4D=AMD)",
      ramPerVcpu: "2 / 4 / 8 GiB + Custom",
      maxScale: "80+ vCPU / 640+ GB",
      disk: "Hyperdisk Balanced",
      sud: "No (Use Flex/Res CUD)",
      cud: "Flex / Resource CUD",
      bestFor: "Modern production web apps, microservices, APIs, standard DBs",
      layman: "The modern everyday SUV — balanced speed, flexible sizing, Titanium offload."
    },
    {
      series: "C4",
      category: "Compute-Optimized v4",
      arch: "x86 Intel Emerald Rapids",
      ramPerVcpu: "~3.75 - 7.5 GiB",
      maxScale: "192 vCPU / 1.5 TB RAM",
      disk: "Hyperdisk Balanced/Extreme",
      sud: "No (Use Flex/Res CUD)",
      cud: "Flex / Resource CUD",
      bestFor: "Latency-sensitive APIs, relational DBs, game servers, caching",
      layman: "The twin-turbo sports sedan — consistently fast CPU speed under load."
    },
    {
      series: "C4A",
      category: "ARM Compute v4",
      arch: "Google Axion (ARM64)",
      ramPerVcpu: "2 / 4 / 8 GiB",
      maxScale: "72+ vCPU",
      disk: "Hyperdisk Balanced/Extreme",
      sud: "No (Use Flex/Res CUD)",
      cud: "Flex / Resource CUD",
      bestFor: "Cloud-native Linux/Docker microservices, GKE arm64 nodes, best price/perf",
      layman: "Apple-Silicon-style efficiency for servers — more work per dollar on ARM64."
    },
    {
      series: "C4D",
      category: "AMD Compute v4",
      arch: "AMD EPYC Turin",
      ramPerVcpu: "~3.875 GiB",
      maxScale: "High core density",
      disk: "Hyperdisk",
      sud: "No (Use Flex/Res CUD)",
      cud: "Flex / Resource CUD",
      bestFor: "High-concurrency web, CPU AI inference, multi-threaded enterprise apps",
      layman: "Heavy-duty multi-lane highway for parallel x86 workloads."
    },
    {
      series: "M4",
      category: "Memory-Optimized v4",
      arch: "High-density Intel + Titanium",
      ramPerVcpu: "Ultra-high RAM ratio",
      maxScale: "248 GB - 6 TB RAM",
      disk: "Hyperdisk Extreme/Balanced",
      sud: "No",
      cud: "Resource CUD",
      bestFor: "Mid-to-large SAP HANA, Redis Enterprise, huge in-memory analytics",
      layman: "A warehouse full of ultra-fast workbench RAM for databases."
    },
    {
      series: "X4",
      category: "Ultra Memory v4",
      arch: "Enterprise scale-up",
      ramPerVcpu: "Massive RAM ratio",
      maxScale: "6 TB - 32 TB RAM",
      disk: "Hyperdisk Extreme",
      sud: "No",
      cud: "Resource CUD",
      bestFor: "Giant SAP HANA ERP & hyper-scale in-memory databases",
      layman: "A skyscraper of RAM when a database simply cannot be split across servers."
    },
    {
      series: "H4D",
      category: "HPC v4",
      arch: "AMD Turin + Cloud RDMA",
      ramPerVcpu: "High mem bandwidth",
      maxScale: "Multi-node RDMA cluster",
      disk: "Hyperdisk / Parallel FS",
      sud: "No",
      cud: "Resource CUD",
      bestFor: "Weather forecasting, CFD, crash simulation, genomics",
      layman: "Supercomputer nodes wired directly together so math talks in microseconds."
    },
    {
      series: "A4 / A4X",
      category: "AI GPU v4",
      arch: "NVIDIA Blackwell B200",
      maxScale: "8x B200 (180-192GB HBM3e each)",
      ramPerVcpu: "High GPU HBM + Host RAM",
      disk: "Hyperdisk ML",
      sud: "No",
      cud: "Resource CUD / Reservations",
      bestFor: "Frontier LLM training & ultra-high-throughput CUDA inference",
      layman: "A fleet of rocket engines for custom PyTorch & CUDA AI models."
    },
    {
      series: "TPU v4 / v5e / v6e / 7x",
      category: "AI ASIC (Not CPU VM)",
      arch: "Google Systolic MXU",
      ramPerVcpu: "32 - 192 GiB HBM/chip",
      maxScale: "Pods up to 4,096 - 9,216 chips",
      disk: "GCS Anywhere Cache / Hyperdisk",
      sud: "No",
      cud: "TPU CUD / Spot",
      bestFor: "JAX / PyTorch-XLA LLM training & cost-efficient Transformer serving",
      layman: "Custom matrix-math assembly lines built specifically for Transformers."
    }
  ],

  sketches: [
    {
      id: "gce-hypervisor",
      pillar: "Compute Engine",
      moduleId: "01-compute",
      file: "01-gce-hypervisor-titanium.svg",
      title: "Host Slicing, Titanium & Live Migration",
      takeaway: "KVM isolates VMs, Titanium silicon offloads networking/disk I/O off your CPU, and Live Migration streams RAM so VMs stay up during host patching."
    },
    {
      id: "gce-v4-map",
      pillar: "Compute Engine",
      moduleId: "01-compute",
      file: "01-gce-v4-family-map.svg",
      title: "v4 Machine Families vs Cloud TPU v4",
      takeaway: "Decode E2, N4, C4, C4A (Axion ARM), C4D, M4, X4, H4D, and A4 (B200) — and keep 4-series CPU VMs distinct from Cloud TPU AI ASICs."
    },
    {
      id: "gce-disks",
      pillar: "Compute Engine",
      moduleId: "01-compute",
      file: "01-gce-hyperdisk-vs-local-ssd.svg",
      title: "Hyperdisk vs Legacy PD vs Local SSD",
      takeaway: "Hyperdisk decouples GB, IOPS, and MB/s (required on v4); Local SSD is blazingly fast NVMe that wipes permanently when stopped or preempted."
    },
    {
      id: "gce-blueprint",
      pillar: "Compute Engine",
      moduleId: "01-compute",
      file: "01-gce-migs-spot-iap.svg",
      title: "Private MIG + Spot + IAP + Cloud NAT",
      takeaway: "Run multi-zone auto-healing fleets with --no-address, outbound updates via Cloud NAT, and zero-public-IP SSH via Identity-Aware Proxy."
    },
    {
      id: "k8s-vm-pod",
      pillar: "Kubernetes (GKE)",
      moduleId: "02-kubernetes",
      file: "02-k8s-vm-vs-container-vs-pod.svg",
      title: "VM vs Container vs Kubernetes Pod",
      takeaway: "VMs carry duplicate Guest OSes; containers share the host kernel; a Pod wraps 1+ containers with shared IP, localhost, and volumes."
    },
    {
      id: "k8s-control-plane",
      pillar: "Kubernetes (GKE)",
      moduleId: "02-kubernetes",
      file: "02-k8s-control-plane-and-nodes.svg",
      title: "GKE Control Plane vs Worker Nodes",
      takeaway: "Google manages kube-apiserver, etcd, scheduler & controllers; GCE Worker Nodes run kubelet, containerd, Dataplane V2 (eBPF), and CSI drivers."
    },
    {
      id: "k8s-traffic",
      pillar: "Kubernetes (GKE)",
      moduleId: "02-kubernetes",
      file: "02-k8s-traffic-flow.svg",
      title: "Gateway / Ingress → Service → Ready Pods",
      takeaway: "Services provide stable DNS over changing Pod IPs; GKE NEGs route Cloud Load Balancer traffic directly to Pod IPs, gated by readinessProbes."
    },
    {
      id: "k8s-autoscaling",
      pillar: "Kubernetes (GKE)",
      moduleId: "02-kubernetes",
      file: "02-k8s-autoscaling-trilogy.svg",
      title: "Autoscaling Trio: HPA vs VPA vs NAP",
      takeaway: "HPA scales Pod count, VPA right-sizes Pod CPU/RAM (run in Off mode alongside HPA), and Cluster Autoscaler/NAP provisions GCE VM nodes."
    },
    {
      id: "k8s-modes",
      pillar: "Kubernetes (GKE)",
      moduleId: "02-kubernetes",
      file: "02-k8s-autopilot-vs-standard.svg",
      title: "GKE Autopilot vs Standard (+ AI/GPU)",
      takeaway: "Autopilot bills per Pod request with $0 slack waste; Standard exposes raw node pools (C4A, A4 GPUs, TPU slices) and Workload Identity keeps secrets keyless."
    },
    {
      id: "gcs-types",
      pillar: "Cloud Storage",
      moduleId: "03-storage",
      file: "03-gcs-block-file-object.svg",
      title: "Block vs File vs Object Storage",
      takeaway: "Block (Hyperdisk) powers OS/DBs, File (Filestore) mounts shared POSIX dirs, and Object (GCS) scales infinitely over HTTPS with strong consistency."
    },
    {
      id: "gcs-classes",
      pillar: "Cloud Storage",
      moduleId: "03-storage",
      file: "03-gcs-classes-and-autoclass.svg",
      title: "Classes, Early Deletion Trap & Autoclass",
      takeaway: "All 4 GCS classes offer ms latency; Archive enforces a 365-day minimum charge (even if deleted early!), while Autoclass automates tiering fee-free on reads."
    },
    {
      id: "gcs-perf",
      pillar: "Cloud Storage",
      moduleId: "03-storage",
      file: "03-gcs-hns-anywhere-cache.svg",
      title: "Hierarchical Namespace (HNS) & Anywhere Cache",
      takeaway: "HNS enables instant atomic folder renames for data lakes; Anywhere Cache places a zonal NVMe SSD read cache right next to GPU/TPU compute."
    },
    {
      id: "gcs-security",
      pillar: "Cloud Storage",
      moduleId: "03-storage",
      file: "03-gcs-security-and-signed-urls.svg",
      title: "Security Guardrails & Direct Signed URLs",
      takeaway: "Combine UBLA, PAP, Soft Delete (disable for scratch!), WORM Bucket Lock, and 15-minute Signed URLs so browsers upload straight to GCS."
    },
    {
      id: "bq-oltp-olap",
      pillar: "BigQuery",
      moduleId: "04-bigquery",
      file: "04-bq-oltp-vs-olap-capacitor.svg",
      title: "Row Storage (OLTP) vs Columnar Capacitor",
      takeaway: "Capacitor stores each column separately so queries skip unread columns — and avoid SELECT * ... LIMIT 5 which still reads every column!"
    },
    {
      id: "bq-internals",
      pillar: "BigQuery",
      moduleId: "04-bigquery",
      file: "04-bq-dremel-colossus-jupiter.svg",
      title: "Inside BigQuery: Borg + Dremel + Colossus",
      takeaway: "Borg hands Dremel tree slots in ms to read Colossus Capacitor files (or GCS BigLake Parquet/Iceberg) across the petabit Jupiter network."
    },
    {
      id: "bq-prune",
      pillar: "BigQuery",
      moduleId: "04-bigquery",
      file: "04-bq-partition-cluster-struct.svg",
      title: "Partitioning + Clustering + STRUCT/ARRAY",
      takeaway: "Partitioning prunes date drawers, Clustering sorts up to 4 columns inside partitions, and ARRAY<STRUCT> eliminates costly JOIN shuffles."
    },
    {
      id: "bq-pricing",
      pillar: "BigQuery",
      moduleId: "04-bigquery",
      file: "04-bq-pricing-and-time-travel.svg",
      title: "Editions Slots, Physical Storage & Time Travel",
      takeaway: "Switch heavy BI to Editions slots, cut compressed storage 50-80% with Physical billing, and recover deleted tables via 7-day Time Travel."
    },
    {
      id: "vertex-factory",
      pillar: "Vertex AI",
      moduleId: "05-vertex",
      file: "05-vertex-ai-factory.svg",
      title: "Vertex AI: The Two-Wing AI Factory",
      takeaway: "GCS + BigQuery feed Wing 1 (serverless Gemini/Model Garden/Agents) and Wing 2 (Workbench, Feature Store, Spot GPU/TPU training & Endpoints)."
    },
    {
      id: "vertex-rag",
      pillar: "Vertex AI",
      moduleId: "05-vertex",
      file: "05-vertex-rag-and-vector-search.svg",
      title: "Enterprise RAG & Small vs Large Vector Rule",
      takeaway: "Embed docs -> hybrid vector retrieval -> grounded Gemini answer. Use BigQuery VECTOR_SEARCH under 100K docs; Vector Search nodes for millions+."
    },
    {
      id: "vertex-cost",
      pillar: "Vertex AI",
      moduleId: "05-vertex",
      file: "05-vertex-caching-and-batch.svg",
      title: "Context Caching, Batch API & Model Routing",
      takeaway: "Cache repeated 100K prefixes, run overnight jobs on 50%-off Batch Prediction, and route 85% of traffic to Gemini Flash."
    },
    {
      id: "vertex-mlops",
      pillar: "Vertex AI",
      moduleId: "05-vertex",
      file: "05-vertex-mlops-skew-and-spot.svg",
      title: "Feature Store (Anti-Skew) & Spot Checkpointing",
      takeaway: "Feature Store guarantees identical offline/online features; Spot GPU/TPU jobs checkpoint to GCS every 15 minutes at 60-70% savings."
    },
    {
      id: "five-pillar-arch",
      pillar: "Architecture",
      moduleId: "06-compare",
      file: "06-five-pillar-reference-architecture.svg",
      title: "How All 5 GCP Pillars Connect in Production",
      takeaway: "Compute Engine + GKE run your compute, Cloud Storage holds your lake, BigQuery powers petabyte SQL analytics, and Vertex AI runs GenAI & ML."
    }
  ],

  quiz: [
    // === PILLAR 1: COMPUTE ENGINE (6) ===
    {
      module: "01 — Compute Engine",
      level: "Noob",
      q: "You spin up a Compute Engine VM (`n4-standard-8`) and stop it (`TERMINATED`) overnight. What stops billing and what keeps billing?",
      options: [
        "Everything is $0 while stopped, including all attached disks.",
        "vCPU and RAM stop billing ($0), while attached Hyperdisks, disk snapshots, and reserved static external IPs continue billing.",
        "You still pay 50% of vCPU costs while stopped.",
        "Stopping deletes the VM automatically."
      ],
      answer: 1,
      explain: "Stopped GCE VMs charge $0 for CPU and memory, but persistent Hyperdisk storage, snapshots, and static external IPs continue billing."
    },
    {
      module: "01 — Compute Engine",
      level: "Intermediate",
      q: "You try to attach a legacy `pd-ssd` boot disk to a new `n4-standard-8` VM and GCP rejects it. Why?",
      options: [
        "N4 VMs only boot from Cloud Storage buckets.",
        "4-series VMs (`N4`, `C4`, `C4A`, `C4D`, `M4`, `X4`) require Hyperdisk (`hyperdisk-balanced` etc.), not legacy Persistent Disk.",
        "N4 VMs only support Local SSD.",
        "`pd-ssd` works only on Windows Server."
      ],
      answer: 1,
      explain: "Google's Titanium-powered 4-series families require Hyperdisk, which decouples Capacity, IOPS, and Throughput independently."
    },
    {
      module: "01 — Compute Engine",
      level: "Expert",
      q: "You run an `n4-standard-8` VM 24/7 for a full month without any Commitment (CUD). Will you receive an automatic Sustained Use Discount (SUD)?",
      options: [
        "Yes — 30% automatic SUD applies to every GCP VM.",
        "No — automatic SUDs apply only to legacy families (`N1`, `N2`, `N2D`, `C2`); use Compute Flexible or Resource CUDs for `N4`/`C4`/`C4A`.",
        "Yes, if you use Spot VMs.",
        "Only if Hyperdisk Extreme is attached."
      ],
      answer: 1,
      explain: "Modern E2, C3, and 4-series machines do not receive automatic SUDs. Commit via Flexible CUDs (~28-46% off) or Resource CUDs (~37-55%+ off)."
    },
    {
      module: "01 — Compute Engine",
      level: "Noob",
      q: "What is the key difference between a `C4` VM and a `Cloud TPU v4`?",
      options: [
        "`C4` is an x86 CPU VM family for general apps/DBs; `TPU v4` is a custom Google AI ASIC programmed via JAX/PyTorch-XLA.",
        "`TPU v4` runs Windows Server faster than `C4`.",
        "`C4` is only for Cloud Storage.",
        "They are identical hardware."
      ],
      answer: 0,
      explain: "`C4` is Compute Engine's 4th-gen Intel Xeon CPU family; `TPU v4` is Google's custom systolic-array matrix accelerator for ML/AI."
    },
    {
      module: "01 — Compute Engine",
      level: "Intermediate",
      q: "Why does Google Titanium improve performance on `N4`, `C4`, and `C4A` VMs?",
      options: [
        "It replaces Linux with a browser OS.",
        "Titanium hardware offloads networking packets, encryption, and Hyperdisk storage I/O off the main CPU so your vCPUs run nearly 100% app code.",
        "It automatically duplicates every VM across 3 continents.",
        "It converts x86 binaries into ARM64."
      ],
      answer: 1,
      explain: "Titanium removes virtualization I/O tax from the host CPU, giving higher effective throughput and lower latency jitter."
    },
    {
      module: "01 — Compute Engine",
      level: "Expert",
      q: "Your security policy forbids assigning external public IP addresses to production GCE VMs (`--no-address`). How can SREs still SSH in safely?",
      options: [
        "Temporarily attach public IPs whenever someone needs SSH.",
        "Connect over HTTPS authenticated by IAM using Identity-Aware Proxy (`gcloud compute ssh ... --tunnel-through-iap`).",
        "Store shared root SSH keys inside a public GCS bucket.",
        "Disable VPC firewall rules."
      ],
      answer: 1,
      explain: "IAP TCP forwarding (`35.235.240.0/20`) lets IAM-authorized users SSH/RDP into private VMs with zero external IPs."
    },

    // === PILLAR 2: KUBERNETES (GKE) (6) ===
    {
      module: "02 — Kubernetes (GKE)",
      level: "Noob",
      q: "How is a Kubernetes `Pod` different from a Virtual Machine on Compute Engine?",
      options: [
        "A Pod boots its own dedicated Guest OS kernel taking 60 seconds.",
        "A Pod wraps one or more lightweight containers sharing the node's Linux kernel, a Pod IP, and mounted volumes, starting in seconds.",
        "A Pod can only run inside BigQuery.",
        "A Pod is a physical NVMe drive."
      ],
      answer: 1,
      explain: "Containers share the host Linux kernel; a Pod is the smallest K8s unit wrapping tightly coupled containers with a shared network namespace."
    },
    {
      module: "02 — Kubernetes (GKE)",
      level: "Intermediate",
      q: "In GKE, you see Pods stuck in `Pending` right after your Horizontal Pod Autoscaler (`HPA`) increases replicas from 4 to 20. What is happening?",
      options: [
        "The containers have a Python syntax error.",
        "Existing worker nodes lack enough unallocated CPU/RAM `requests`; Cluster Autoscaler / Autopilot must add GCE nodes (or check max-nodes/quota).",
        "Cloud Storage UBLA blocked the Pods.",
        "The Service type was set to `ClusterIP`."
      ],
      answer: 1,
      explain: "`Pending` means `kube-scheduler` cannot find a node with sufficient requested CPU/RAM/GPU capacity."
    },
    {
      module: "02 — Kubernetes (GKE)",
      level: "Intermediate",
      q: "Which Kubernetes probe removes an overloaded or warming Pod from `Service` load balancing WITHOUT restarting the container?",
      options: [
        "`livenessProbe`",
        "`readinessProbe`",
        "`DaemonSet`",
        "`ClusterIP`"
      ],
      answer: 1,
      explain: "`readinessProbe` controls whether a Pod receives traffic in Service Endpoints; `livenessProbe` restarts deadlocked containers."
    },
    {
      module: "02 — Kubernetes (GKE)",
      level: "Expert",
      q: "What is the key billing and operational difference between **GKE Autopilot** and **GKE Standard**?",
      options: [
        "Autopilot bills per Pod CPU/RAM/storage requests with Google-managed hardened nodes (zero slack waste); Standard bills per GCE VM node-hour and gives full node-pool control.",
        "Autopilot does not support `Deployment` or `HPA`.",
        "Standard has no Worker Nodes.",
        "Autopilot costs $0 for Pod CPU."
      ],
      answer: 0,
      explain: "Autopilot removes node-level management and idle node slack; Standard gives raw node control for specialized `A4`/TPU pools, sysctls, and DaemonSets."
    },
    {
      module: "02 — Kubernetes (GKE)",
      level: "Expert",
      q: "Why does GKE's **Container-Native Load Balancing (`NEG`s)** outperform legacy `NodePort` load balancing?",
      options: [
        "It disables TLS encryption.",
        "GCP's Cloud Load Balancer routes traffic directly to Pod VPC Alias IPs via Network Endpoint Groups, skipping extra node-to-node `kube-proxy` hops.",
        "It forces every Pod onto a single node.",
        "It stores Pod logs in BigQuery."
      ],
      answer: 1,
      explain: "With VPC-native NEGs, the external/internal Load Balancer targets Pod IPs directly for lower latency and cleaner health checking."
    },
    {
      module: "02 — Kubernetes (GKE)",
      level: "Intermediate",
      q: "How should a GKE Pod authenticate to read a Cloud Storage bucket or write to BigQuery safely?",
      options: [
        "Export a Service Account JSON key into a Kubernetes `Secret`.",
        "Enable **Workload Identity Federation for GKE**, binding the Kubernetes `ServiceAccount` directly to a GCP IAM `ServiceAccount`.",
        "Make the GCS bucket public (`allUsers`).",
        "Hardcode credentials inside the Dockerfile."
      ],
      answer: 1,
      explain: "Workload Identity issues automatic short-lived OIDC tokens to Pods with zero static JSON keys to rotate or leak."
    },

    // === PILLAR 3: CLOUD STORAGE (6) ===
    {
      module: "03 — Cloud Storage",
      level: "Noob",
      q: "How does **Cloud Storage (`Archive`)** differ operationally from **AWS `S3 Glacier Deep Archive`**?",
      options: [
        "GCS `Archive` requires waiting 24 hours to rehydrate files before reading.",
        "GCS `Archive` provides instant millisecond first-byte access via the same API, whereas Glacier Deep Archive requires 12–48 hour async restores.",
        "GCS `Archive` has zero early-deletion duration.",
        "GCS `Archive` can be mounted directly as a Windows C: drive."
      ],
      answer: 1,
      explain: "All 4 GCS classes (Standard, Nearline, Coldline, Archive) provide sub-second first-byte access without restore delays."
    },
    {
      module: "03 — Cloud Storage",
      level: "Intermediate",
      q: "You upload 10 TB of logs to GCS `Archive` class, and delete them 10 days later. What happens to your bill?",
      options: [
        "You only pay for 10 days of Archive storage.",
        "You trigger an early-deletion charge for the remaining 355 days of Archive's 365-day minimum duration.",
        "Archive deletes within 30 days are free.",
        "Autoclass automatically refunds you."
      ],
      answer: 1,
      explain: "Nearline (30d), Coldline (90d), and Archive (365d) charge for the full minimum retention window if deleted or overwritten early."
    },
    {
      module: "03 — Cloud Storage",
      level: "Expert",
      q: "Why should you enable **Hierarchical Namespace (`HNS`) + Anywhere Cache** on a GCS bucket used by 50 GPU training nodes?",
      options: [
        "`HNS` enables real atomic folder renames and higher QPS, while `Anywhere Cache` adds a fast zonal NVMe SSD read cache right next to your GPUs.",
        "It converts GCS into a relational SQL database.",
        "It eliminates IAM permissions.",
        "It makes public internet egress free."
      ],
      answer: 0,
      explain: "HNS fixes flat-namespace folder rename bottlenecks, and Anywhere Cache cuts GPU data-loading latency and repeated remote read fees."
    },
    {
      module: "03 — Cloud Storage",
      level: "Intermediate",
      q: "Your team deletes 20 TB of scratch Parquet files from a GCS bucket, yet storage billing stays unchanged for 7 days. Why?",
      options: [
        "GCS bills once per decade.",
        "**Soft Delete** (7-day default) or **Object Versioning** retained the deleted files in recoverable storage until retention expires.",
        "`gcloud storage rm` only deletes metadata, never data.",
        "Standard class has a 30-day minimum duration."
      ],
      answer: 1,
      explain: "Soft-deleted and noncurrent versioned objects continue billing for storage; disable Soft Delete (`--soft-delete-duration=0`) on temporary scratch buckets."
    },
    {
      module: "03 — Cloud Storage",
      level: "Noob",
      q: "You want users' web browsers to upload 500 MB videos straight into a private GCS bucket without passing traffic through your GKE/GCE backend. What feature do you use?",
      options: [
        "Grant `allUsers` Storage Admin.",
        "Generate a short-lived **Signed URL** on your API so the browser uploads directly to GCS over HTTPS.",
        "Attach Hyperdisk Extreme to every user's laptop.",
        "Use `bq load` from the browser."
      ],
      answer: 1,
      explain: "Signed URLs act as a time-limited cryptographic VIP pass for direct browser-to-GCS uploads/downloads without exposing credentials or burning API bandwidth."
    },
    {
      module: "03 — Cloud Storage",
      level: "Expert",
      q: "Your Vertex AI training jobs and BigQuery pipelines run in `us-central1`. Why should you prefer a `us-central1` Regional bucket over a `US` Multi-Region bucket?",
      options: [
        "Multi-Region buckets cannot store Parquet files.",
        "Matching single-region storage costs ~30% less per GB and prevents cross-region read transfer fees when compute runs in `us-central1`.",
        "Regional buckets disable IAM.",
        "Multi-Region only supports Archive class."
      ],
      answer: 1,
      explain: "Co-locating internal analytics/AI storage and compute in the same single region maximizes bandwidth and avoids multi-region storage/egress premiums."
    },

    // === PILLAR 4: BIGQUERY (6) ===
    {
      module: "04 — BigQuery",
      level: "Noob",
      q: "On BigQuery On-Demand pricing ($6.25/TiB), does running `SELECT * FROM big_table LIMIT 5` scan only 5 rows?",
      options: [
        "Yes, `LIMIT 5` makes the query virtually free.",
        "No! BigQuery still scans all columns across the table before returning 5 rows. Use Table Preview (free) or select exact columns + partition filters.",
        "Only if the table has > 10 rows.",
        "`LIMIT 5` works only in Editions."
      ],
      answer: 1,
      explain: "`LIMIT` limits returned rows only, NOT bytes scanned. Columnar `Capacitor` skips unrequested columns, so never use `SELECT *` on On-Demand."
    },
    {
      module: "04 — BigQuery",
      level: "Intermediate",
      q: "Which BigQuery internal format allows `SELECT country, SUM(price)` on a 100-column table to skip reading the other 98 columns completely?",
      options: [
        "`Capacitor` (Columnar Storage Format) stored on `Colossus`",
        "`Local SSD`",
        "`Hyperdisk Extreme`",
        "`kube-proxy`"
      ],
      answer: 0,
      explain: "Capacitor stores each column separately and compresses repeating values tightly, cutting I/O and On-Demand query bills dramatically."
    },
    {
      module: "04 — BigQuery",
      level: "Expert",
      q: "When does switching a BigQuery dataset from **Logical** to **Physical** storage billing save money?",
      options: [
        "Never — Physical costs roughly double per GiB.",
        "Whenever the dataset's compression ratio exceeds ~2x (most JSON/log tables compress 4x–10x!), even after accounting for Time Travel bytes.",
        "Only for empty tables.",
        "Only when using `SELECT *`."
      ],
      answer: 1,
      explain: "Physical rates are ~2x Logical rates per GiB, so any dataset compressing better than 2x (verify in `INFORMATION_SCHEMA.TABLE_STORAGE`) saves 50–80%."
    },
    {
      module: "04 — BigQuery",
      level: "Intermediate",
      q: "A daily-partitioned BigQuery table receives new rows every day for 2 years, never editing old days. What happens to storage costs on partitions older than 90 days?",
      options: [
        "Old partitions are deleted automatically.",
        "Each untouched partition automatically drops ~50% into **Long-Term Storage** pricing (appending to today does not reset yesterday's 90-day clock).",
        "Prices double after 90 days.",
        "You must manually migrate them to Archive GCS."
      ],
      answer: 1,
      explain: "BigQuery evaluates the 90-day inactivity clock **per partition**, cutting cold partition storage costs ~50% automatically."
    },
    {
      module: "04 — BigQuery",
      level: "Expert",
      q: "You need to query 200 TB of Apache Iceberg and Parquet files sitting in Cloud Storage without duplicating data into BigQuery storage, while enforcing column-level security. What do you use?",
      options: [
        "`BigLake` external tables",
        "`Local SSD`",
        "`kubectl port-forward`",
        "`NodePort` Services"
      ],
      answer: 0,
      explain: "BigLake lets BigQuery query open lake formats (Iceberg, Parquet, Delta) directly on GCS with fine-grained column/row governance."
    },
    {
      module: "04 — BigQuery",
      level: "Noob",
      q: "Someone accidentally runs `DELETE FROM analytics.orders` without a `WHERE` clause an hour ago. How can you recover the rows in seconds?",
      options: [
        "Re-train a Gemini model from scratch.",
        "Query the table using BigQuery **Time Travel** (`FOR SYSTEM_TIME AS OF TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 2 HOUR)`).",
        "Enable `Autoclass`.",
        "Reboot the GKE Control Plane."
      ],
      answer: 1,
      explain: "BigQuery Time Travel keeps 7 days of historical snapshots (plus 7-day Fail-Safe), allowing instant SQL recovery."
    },

    // === PILLAR 5: VERTEX AI (6) ===
    {
      module: "05 — Vertex AI",
      level: "Noob",
      q: "What is **RAG (Retrieval-Augmented Generation)** on Vertex AI?",
      options: [
        "Rewriting your Python app in Rust.",
        "Searching your private documents/database first, pasting the most relevant snippets into the prompt, and asking Gemini to answer grounded in those facts.",
        "Renting an `X4` 32 TB RAM VM.",
        "Encrypting Cloud Storage buckets with CMEK."
      ],
      answer: 1,
      explain: "RAG grounds LLMs in up-to-date private company facts without retraining model weights, drastically reducing hallucinations."
    },
    {
      module: "05 — Vertex AI",
      level: "Intermediate",
      q: "Your startup has 20,000 PDF chunks for a low-traffic internal RAG chatbot. Why should you avoid deploying dedicated **Vertex AI Vector Search** index nodes at first?",
      options: [
        "Vector Search doesn't support text embeddings.",
        "Deployed Vector Search Index Endpoints bill **24/7 per node-hour** even at 0 queries; **BigQuery `VECTOR_SEARCH`** or **Vertex AI Search** is vastly cheaper at small scale.",
        "Vector Search only runs on Windows.",
        "Vector Search requires `H4D` RDMA nodes."
      ],
      answer: 1,
      explain: "Dedicated Vector Search serving nodes incur continuous hourly charges. Use BigQuery `VECTOR_SEARCH` for <100K vectors, and Vector Search for millions+ or high QPS."
    },
    {
      module: "05 — Vertex AI",
      level: "Expert",
      q: "How do you slash LLM costs by 50%+ when summarizing 500,000 archived support tickets overnight with Gemini?",
      options: [
        "Send 500,000 synchronous online calls with Google Search Grounding enabled on every row.",
        "Use **Vertex AI Batch Prediction** (~50% async token discount) + **Context Caching** if sharing a large static prompt rubric.",
        "Deploy a 24/7 `A4` Blackwell GPU cluster.",
        "Store the tickets in GCS Archive."
      ],
      answer: 1,
      explain: "Async Batch Prediction from GCS/BigQuery cuts token rates ~50%, and Context Caching discounts repeated prompt prefixes."
    },
    {
      module: "05 — Vertex AI",
      level: "Expert",
      q: "What problem does **Vertex AI Feature Store** solve?",
      options: [
        "It stores Docker container layers for GKE.",
        "**Training-serving skew** — computing features once in BigQuery and serving identical definitions to offline training and `<10ms` online endpoints.",
        "It replaces Hyperdisk on `N4` VMs.",
        "It automatically creates VPC firewalls."
      ],
      answer: 1,
      explain: "When offline SQL training logic diverges from online Python feature code, accuracy silently drops; Feature Store unifies both."
    },
    {
      module: "05 — Vertex AI",
      level: "Intermediate",
      q: "You are fine-tuning a 7B open-weights model for 24 hours on expensive GPUs. How can you cut GPU bills 60–70% safely?",
      options: [
        "Use **Spot VMs** inside Vertex AI Custom Training and save checkpoints to **GCS** (with Anywhere Cache) every 15 minutes.",
        "Run the training inside a BigQuery `SELECT` query.",
        "Disable checkpointing so training runs lighter.",
        "Use `Archive` storage for live epoch writes."
      ],
      answer: 0,
      explain: "Spot GPUs/TPUs save 60–70% on Custom Training, and periodic GCS checkpointing ensures preempted jobs resume cleanly instead of restarting from scratch."
    },
    {
      module: "05 — Vertex AI",
      level: "Noob",
      q: "Why do enterprises call Gemini through **Vertex AI** (`google-genai` with `vertexai=True`) instead of consumer AI chat tools?",
      options: [
        "Vertex AI forces prompts to train public Google models.",
        "Vertex AI guarantees **zero data training on your prompts**, IAM/CMEK security, VPC Service Controls, and regional data residency.",
        "Vertex AI skips IAM permissions entirely.",
        "Vertex AI runs locally inside the user's browser."
      ],
      answer: 1,
      explain: "Enterprise Vertex AI keeps prompts private (never used for public model training) and integrates with IAM, CMEK, and VPC-SC."
    }
  ]
};
