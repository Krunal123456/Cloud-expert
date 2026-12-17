window.GCP_PRODUCT_ENCYCLOPEDIA = {
  products: [
    {
      id: "compute",
      name: "Compute Engine (GCE)",
      badge: "Pillar 1",
      moduleId: "01-compute",
      color: "blue",
      tagline: "Virtual Machines, Google Titanium Silicon, v4 (4-Series) Families, Hyperdisk, Regional MIGs, IAP & CUDs",
      cards: [
        {
          id: "gce-foundations",
          level: "Noob",
          category: "Core Architecture",
          title: "Projects, Regions, Zones & Global VPC",
          analogy: "A Project is your billing wallet; a Region is a metro area; Zones are separate buildings; a Global VPC is one private hallway connecting every region.",
          details: [
            "Every VM, disk, bucket, dataset, and endpoint belongs to exactly one Project (billing, quota, IAM boundary).",
            "Regions (e.g. us-central1, europe-west1, asia-south1) hold 3+ isolated Zones (us-central1-a/b/c) with separate power, cooling, and network.",
            "A single Compute Engine VM lives in ONE Zone — spread fleets across zones with a Regional MIG for HA.",
            "GCP VPCs are GLOBAL across all regions while Subnets are REGIONAL (spanning all zones in that region), enabling native RFC1918 private IPs across continents without VPC peering."
          ],
          flagsOrSyntax: "gcloud config set project MY_PROJECT_ID",
          pricingImpact: "Ingress = $0 | Same-zone internal = $0 | Cross-zone same region ≈ $0.01/GB | Cross-region ≈ $0.02–$0.08+/GB | Internet egress ≈ $0.08–$0.12/GB.",
          trap: "Splitting chatty VMs and databases across zones in the same region silently adds ~$0.01/GB transfer fees."
        },
        {
          id: "gce-iam-sa",
          level: "Noob",
          category: "Identity & Security",
          title: "IAM Service Accounts & Metadata Server (Zero JSON Keys)",
          analogy: "Instead of taping a house key under the doormat (JSON key file), attach an electronic badge (Service Account) directly to the VM.",
          details: [
            "Attach a dedicated IAM Service Account directly to each VM (--service-account + --scopes=cloud-platform).",
            "Applications use Application Default Credentials (ADC) via the GCP Metadata Server to fetch short-lived OAuth tokens automatically.",
            "Avoid legacy Basic Roles (Owner/Editor/Viewer); use Predefined Roles (e.g. roles/storage.objectViewer) or Custom Roles.",
            "Use Service Account-based firewall rules instead of fragile Network Tags for zero-trust east-west traffic."
          ],
          flagsOrSyntax: "--service-account=app-runtime@proj.iam.gserviceaccount.com --scopes=cloud-platform",
          pricingImpact: "IAM, Service Accounts, and VPC Firewall rules are free ($0).",
          trap: "Never download static JSON Service Account keys onto VMs, laptops, or Docker images — leaked keys never expire until revoked."
        },
        {
          id: "gce-titanium-live-mig",
          level: "Intermediate",
          category: "Internals",
          title: "KVM Hypervisor, Google Titanium & Live Migration",
          analogy: "Your VM is a soundproof apartment; Titanium is the building concierge handling all mail, locks, and deliveries so you never pause work.",
          details: [
            "KVM-based hypervisor isolates tenant CPU and RAM on physical Google hosts.",
            "Google Titanium offloads virtual networking, TLS/disk encryption, and Hyperdisk storage I/O onto dedicated silicon chips (~0% hypervisor CPU tax, low jitter).",
            "Live Migration streams a running VM's live RAM over Google's network to a healthy host during firmware patches or hardware maintenance — ZERO reboot downtime!"
          ],
          flagsOrSyntax: "--maintenance-policy=MIGRATE (default on CPU VMs)",
          pricingImpact: "Included in standard VM pricing — prevents costly maintenance downtime.",
          trap: "GPU VMs (A4), Cloud TPU VMs, Spot VMs, and certain ultra-large bare-metal instances CANNOT live-migrate (they terminate/restart on host maintenance)."
        },
        {
          id: "gce-naming-grammar",
          level: "Noob",
          category: "Machine Shapes",
          title: "Machine Naming Grammar & Custom Shapes",
          analogy: "Every GCE shape name is a compact recipe: <family>-<RAM ratio>-<vCPUs>.",
          details: [
            "Format: <series>-<profile>-<vcpus> (plus optional -lssd suffix for bundled Local SSD).",
            "highcpu = 2 GiB RAM per vCPU | standard = 4 GiB RAM per vCPU | highmem = 8 GiB RAM per vCPU.",
            "Example: n4-standard-8 = Gen-4 General Purpose, 8 vCPUs, 32 GiB RAM.",
            "Custom shapes (e.g. n4-custom-6-20480) let you buy exact vCPUs + RAM instead of paying for fixed t-shirt RAM you never touch."
          ],
          flagsOrSyntax: "--machine-type=n4-standard-8 (or --machine-type=n4-custom-6-20480)",
          pricingImpact: "Customizing RAM/vCPU cuts wasted memory spend; check GCP Recommender for rightsizing hints.",
          trap: "Not all families allow arbitrary custom shapes (N4 supports custom; specialized C4/M4/X4/A4 use fixed tiers)."
        },
        {
          id: "gce-families-budget-general",
          level: "Intermediate",
          category: "v4 Machine Lineup",
          title: "Budget (E2) & General Purpose v4 (N4, N4A, N4D)",
          analogy: "E2 is the economy hatchback for errands; N4 is the reliable modern SUV powered by Titanium.",
          details: [
            "E2 (Gen 2): Shared/dedicated x86 cores (0.25–32 vCPUs, up to 128 GB RAM). Best for dev/test and e2-micro Always-Free Tier. Uses legacy Persistent Disk (pd-*).",
            "N4 (Gen 4): 5th-Gen Intel Xeon Emerald Rapids + Titanium (N4A = Google Axion ARM, N4D = AMD). 2/4/8 GiB per vCPU + Custom shapes, 80+ vCPUs / 640+ GB RAM.",
            "N4 replaces N2 as the default modern workhorse for production backends, microservices, CI/CD, and general databases."
          ],
          flagsOrSyntax: "--machine-type=n4-standard-4 --create-disk=type=hyperdisk-balanced,...",
          pricingImpact: "n4-standard-8 benchmark ≈ $0.36–$0.39/hr US (~$265–$285/mo 24/7 before CUDs). Billed per-second (1-min min).",
          trap: "N4 does NOT get automatic Sustained Use Discounts (SUDs) and REJECTS legacy Persistent Disk (pd-ssd/pd-balanced)."
        },
        {
          id: "gce-families-compute-arm-amd",
          level: "Intermediate",
          category: "v4 Machine Lineup",
          title: "Compute-Optimized v4: C4 (Intel), C4A (Axion ARM) & C4D (AMD Turin)",
          analogy: "Twin-turbo sports cars tuned for raw per-core speed, Arm64 efficiency, or massive thread density.",
          details: [
            "C4: 5th-Gen Intel Xeon + Titanium, up to 192 vCPUs & 1.5 TB DDR5 RAM, up to 200 Gbps Tier_1 networking (400 Gbps on C4N). Ideal for latency-critical APIs, Postgres/MySQL, Redis, game servers.",
            "C4A: Custom Google Axion (Arm64 Neoverse V2) + Titanium, 2/4/8 GiB/vCPU. Delivers the BEST price-performance in GCE for Linux/Docker workloads compiled for arm64 (Go, Python, Node, Java, Rust).",
            "C4D: 5th-Gen AMD EPYC Turin + Titanium (~3.875 GiB/vCPU), ultra-high core density for parallel enterprise apps, media encoding, and CPU inference."
          ],
          flagsOrSyntax: "--machine-type=c4a-standard-4 --create-disk=...,image-family=debian-12-arm64",
          pricingImpact: "c4-standard-8 ≈ $0.395/hr | C4A significantly lowers cost-per-request for compatible Linux containers.",
          trap: "C4A runs arm64 (aarch64), NOT x86_64 — Windows Server and x86-only binaries fail unless rebuilt for linux/arm64. High 100–400 Gbps speeds require explicit TIER_1 networking."
        },
        {
          id: "gce-families-mem-hpc-gpu",
          level: "Expert",
          category: "v4 Machine Lineup",
          title: "Memory (M4, X4), HPC (H4D) & Blackwell AI GPU (A4 / A4X)",
          analogy: "M4/X4 are RAM skyscrapers; H4D wires nodes into a supercomputer; A4 straps 8 NVIDIA Blackwell rockets to one host.",
          details: [
            "M4 (Memory-Optimized v4): 248 GiB – 6 TB RAM + Hyperdisk Extreme for mid-to-large SAP HANA and Redis Enterprise.",
            "X4 (Ultra Memory v4): 6 TB – 32 TB RAM (up to 1,920 vCPUs!) for giant un-shardable SAP HANA ERP & OLAP databases.",
            "H4D (HPC v4): AMD Turin + Cloud RDMA (~200 Gbps ultra-low latency) for MPI weather forecasting, CFD, crash simulation, and genomics.",
            "A4 / A4X (AI GPU v4): 8× NVIDIA Blackwell B200 / GB200 GPUs (~180–192 GB HBM3e each), NVLink 5, and Hyperdisk ML for frontier LLM training & CUDA serving."
          ],
          flagsOrSyntax: "--machine-type=x4-megamem-960-16384  |  --machine-type=a4-highgpu-8g",
          pricingImpact: "Resource CUDs save up to 55%+ on 3-year steady M4/X4 enterprise deployments.",
          trap: "Never rent A4/GPU nodes 24/7 unless saturated — use Spot or Reservations, and remember GPU VMs cannot live-migrate."
        },
        {
          id: "gce-tpu-disambiguation",
          level: "Intermediate",
          category: "Disambiguation",
          title: "4-Series CPU VMs vs Cloud TPU v4 / v5e / v6e (Trillium) / 7x (Ironwood)",
          analogy: "C4 is a general multi-purpose Swiss Army knife CPU; Cloud TPU is an assembly line built strictly for matrix multiplication.",
          details: [
            "4-Series VMs (N4, C4, C4A, M4, X4) are general-purpose x86/ARM CPUs running Linux, Windows, Docker, Postgres, Java, etc.",
            "Cloud TPUs (v4, v5e, v5p, v6e Trillium, TPU7x Ironwood) are custom Google AI ASICs with systolic-array MXUs + 32–192 GiB HBM per chip.",
            "TPUs scale via Optical Circuit Switches (OCS) into Pods up to 4,096 chips (TPU v4) or 9,216 chips (Ironwood).",
            "TPUs compile via XLA (JAX, PyTorch/XLA, TensorFlow) and cannot run arbitrary CUDA kernels or general OS workloads."
          ],
          flagsOrSyntax: "gcloud compute tpus tpu-vm create my-tpu --zone=us-central2-b --accelerator-type=v4-8",
          pricingImpact: "TPU v5e / v6e Trillium deliver standout cost-per-token on large Transformer training/serving vs GPUs.",
          trap: "Confusing 'v4' in Cloud TPU v4 with 4-series CPU VMs (N4/C4) — completely different silicon, programming model, and pricing!"
        },
        {
          id: "gce-storage-hyperdisk-pd-lssd",
          level: "Intermediate",
          category: "Block Storage",
          title: "Hyperdisk vs Legacy Persistent Disk vs Local SSD",
          analogy: "Hyperdisk gives 3 separate speed/size dials; Legacy PD links speed to GB size; Local SSD is blazing fast scratch memory bolted inside the host.",
          details: [
            "Hyperdisk (REQUIRED on N4, C4, C4A, C4D, M4, X4): Decouples Capacity (GB), IOPS, and Throughput (MB/s) so you tune performance live with zero downtime.",
            "Hyperdisk Tiers: hyperdisk-balanced (boot/DBs), hyperdisk-extreme (extreme DB IOPS), hyperdisk-throughput (Kafka/analytics), hyperdisk-ml (read-only-many AI data/weights).",
            "Legacy Persistent Disk (Gen 1–3 E2/N1/N2/C2): pd-standard (HDD), pd-balanced, pd-ssd, pd-extreme, plus Regional PD (2-zone synchronous replication, RPO=0).",
            "Local SSD: Physically soldered NVMe inside the host (375 GB / 3 TB slices), sub-ms latency & millions of IOPS — EPHEMERAL (data WIPED on stop, preemption, or host failure!)."
          ],
          flagsOrSyntax: "--create-disk=auto-delete=yes,boot=yes,type=hyperdisk-balanced,size=30",
          pricingImpact: "Hyperdisk lets you scale IOPS up for peak traffic and down off-peak without inflating GB capacity.",
          trap: "1) Attaching pd-ssd to N4 fails! 2) Stopping a VM with Local SSD wipes local data! 3) Deleting a VM without auto-delete=yes leaves orphan Hyperdisks billing forever!"
        },
        {
          id: "gce-images-snapshots-migs",
          level: "Intermediate",
          category: "Resilience & Scale",
          title: "Images, Snapshots, Machine Images, Instance Templates & Regional MIGs",
          analogy: "An Instance Template is the cookie cutter; a Regional MIG is the automated baker making cookies across 3 zones and replacing burnt ones.",
          details: [
            "OS Image (bootable template) vs Disk Snapshot (incremental single-disk backup stored cheaply in GCS) vs Machine Image (all disks + metadata + config of a VM).",
            "Instance Template: Immutable blueprint of machine type, Hyperdisk, startup/shutdown scripts, and service account.",
            "Regional Managed Instance Group (MIG): Spreads VMs across 3 zones with Auto-healing (recreates unhealthy VMs), Autoscaling (CPU, HTTP LB RPS, Pub/Sub depth), and zero-downtime Rolling Updates.",
            "Startup & Shutdown Scripts: Automate setup at boot or drain connections gracefully during a 30s Spot preemption warning."
          ],
          flagsOrSyntax: "gcloud compute instance-groups managed create prod-mig --region=us-central1 --template=web-tpl --size=3",
          pricingImpact: "Autoscaling MIGs + Spot fallback cut idle capacity waste without risking zone outages.",
          trap: "Running a single standalone VM in one zone for production — a single zonal outage or maintenance event takes your app down."
        },
        {
          id: "gce-shielded-confidential-iap-nat",
          level: "Expert",
          category: "Zero-Trust Security",
          title: "Shielded/Confidential VMs, OS Login, IAP Tunneling & Cloud NAT",
          analogy: "Put VMs in a windowless vault (--no-address), let staff enter via badge-checked elevator (IAP), and send outgoing deliveries via Cloud NAT.",
          details: [
            "Shielded VM (default): Virtual TPM + UEFI Secure Boot + integrity monitoring blocks rootkits and bootkits.",
            "Confidential VM (AMD SEV / Intel TDX): Encrypts VM RAM in hardware while actively running — even physical memory dumps see ciphertext.",
            "OS Login: Maps Linux SSH users and sudo permissions directly to Google IAM instead of manual authorized_keys metadata.",
            "Identity-Aware Proxy (IAP): SSH/RDP over HTTPS (--tunnel-through-iap via 35.235.240.0/20) to VMs with --no-address (ZERO public IPs!).",
            "Cloud NAT: Grants private VMs outbound internet (apt/pip) while blocking unsolicited inbound internet connections."
          ],
          flagsOrSyntax: "gcloud compute ssh web-node-1 --zone=us-central1-a --tunnel-through-iap",
          pricingImpact: "External static IPs cost money (especially unused ones!); private VMs + IAP remove public IP exposure and charges.",
          trap: "Opening tcp:22 to 0.0.0.0/0 on public VM IPs or forgetting Cloud NAT when private VMs need outbound package updates."
        },
        {
          id: "gce-discounts-cost-rules",
          level: "Expert",
          category: "FinOps & Pricing",
          title: "Per-Second Billing, Instance Schedules, SUDs vs CUDs & Spot VMs",
          analogy: "Don't pay 24/7 taxi rates for a parked car: stop dev VMs at night, buy Flexible CUDs for steady base load, and Spot VMs for burst.",
          details: [
            "Per-second billing after a 1-minute minimum per boot. Stopped (TERMINATED) VMs pay $0 for vCPU/RAM (attached disks & static IPs still bill).",
            "Instance Schedules: Auto-stop dev/staging VMs at 7 PM and start at 8 AM weekdays (~70% CPU/RAM savings).",
            "Sustained Use Discounts (SUDs): Automatic 20–30% monthly discount ONLY on legacy N1/N2/N2D/C2 — NOT on E2, C3, N4, C4, C4A, C4D!",
            "Compute Flexible CUDs (Spend-based): ~28% (1-yr) / ~46% (3-yr) off across N4, C4, C4A, C4D, C3, N2, AND GKE! Resource CUDs go up to ~37% / ~55%+.",
            "Spot VMs: Flat predictable 60–91% discount (no AWS-style auction spikes) with 30-second preemption notice."
          ],
          flagsOrSyntax: "--provisioning-model=SPOT --instance-termination-action=DELETE",
          pricingImpact: "Combining Flex CUDs (steady fleet) + Spot (burst) + Instance Schedules (dev) typically cuts GCE bills 40–80%.",
          trap: "Assuming N4/C4/C4A get automatic SUDs like N2 — without a CUD you pay full On-Demand price 24/7!"
        }
      ]
    },
    {
      id: "kubernetes",
      name: "Kubernetes (GKE)",
      badge: "Pillar 2",
      moduleId: "02-kubernetes",
      color: "indigo",
      tagline: "Containers & Pods, Control Plane vs Nodes, Services, Gateway/NEGs, HPA/VPA/NAP, Autopilot vs Standard & AI on GKE",
      cards: [
        {
          id: "k8s-vm-container-pod",
          level: "Noob",
          category: "Core Concepts",
          title: "VM vs Container vs Kubernetes Pod",
          analogy: "A VM rents a whole house with its own OS; a Container is a sealed shipping box sharing the host kernel; a Pod is a pea pod sharing 1 IP.",
          details: [
            "Virtual Machine: Boots full Guest OS (GBs RAM, 30–90s startup).",
            "Container (Docker/OCI): Packages only app + dependencies, shares host Linux kernel, starts in <1 second.",
            "Pod: Smallest deployable Kubernetes object — holds 1 main container (plus optional sidecars like log forwarder/proxy) sharing one Pod IP, localhost, and mounted volumes.",
            "GKE runs Google-managed Kubernetes (inspired by Google's internal Borg orchestrator)."
          ],
          flagsOrSyntax: "kubectl get pods -A -o wide",
          pricingImpact: "Bin-packing many lightweight Pods onto shared compute cuts OS overhead dramatically vs 1 VM per microservice.",
          trap: "Treating Pods as permanent pets — Pod IPs and local container filesystems vanish whenever a Pod restarts or reschedules!"
        },
        {
          id: "k8s-control-plane-nodes",
          level: "Intermediate",
          category: "Internals",
          title: "Control Plane (Google-Managed) vs Worker Nodes (GCE VMs)",
          analogy: "Control Plane is the restaurant front desk & kitchen manager; Worker Nodes are the chefs actually cooking orders.",
          details: [
            "Control Plane (100% Google-managed, zero SSH): kube-apiserver (REST/TLS front door), etcd (cluster state ledger), kube-scheduler (assigns Pending Pods to Nodes), Controller Manager (reconciliation loops: Desired vs Actual), Cloud Controller Manager (provisions GCP LBs & Hyperdisks).",
            "Worker Nodes (GCE VMs): kubelet (node agent), containerd (OCI runtime), Dataplane V2 (Cilium eBPF fast kernel routing & NetworkPolicy), CSI Drivers (Hyperdisk / Filestore / gcsfuse).",
            "Declarative Reconciliation: You declare desired state in YAML; controllers continuously heal crashes or drift."
          ],
          flagsOrSyntax: "gcloud container clusters get-credentials prod-autopilot --region=us-central1",
          pricingImpact: "Control plane fee is $0.10/hr (~$73/mo), EXCEPT 1 Autopilot OR 1 Zonal Standard cluster is FREE per billing account!",
          trap: "Trying to SSH into GKE Control Plane nodes or sizing a multi-cluster sprawl when 1 cluster with Namespaces avoids extra $73/mo fees."
        },
        {
          id: "k8s-workloads",
          level: "Intermediate",
          category: "Workload Controllers",
          title: "Deployment, ReplicaSet, StatefulSet, DaemonSet, Job & CronJob",
          analogy: "Pick the right manager: stateless clone army (Deployment), sticky-named DBs (StatefulSet), 1-per-node helper (DaemonSet), or finite batch runner (Job).",
          details: [
            "Deployment + ReplicaSet: Manages stateless Pods with zero-downtime rolling updates and instant rollbacks (kubectl rollout undo).",
            "StatefulSet: Gives sticky DNS names (db-0, db-1), ordered startup, and persistent dedicated PVCs for stateful Postgres/Redis/Kafka.",
            "DaemonSet: Guarantees exactly 1 Pod per Node (log agents, monitoring, NVIDIA GPU drivers).",
            "Job / CronJob: Runs Pods to completion (exit 0) for migrations/ETL or on a cron schedule, then stops billing."
          ],
          flagsOrSyntax: "kubectl rollout status deploy/api-server  |  kubectl rollout undo deploy/api-server",
          pricingImpact: "Jobs & CronJobs stop consuming Pod/Autopilot compute the moment they finish.",
          trap: "Running a stateful database inside a Deployment with emptyDir — every restart deletes your database!"
        },
        {
          id: "k8s-configs-probes",
          level: "Intermediate",
          category: "Reliability & Config",
          title: "ConfigMaps, Secrets & The 3 Health Probes (Startup, Readiness, Liveness)",
          analogy: "Readiness asks 'are you ready for customers?'; Liveness asks 'are you frozen and need a reboot?'; Startup gives slow apps time to wake up.",
          details: [
            "ConfigMap stores non-sensitive config (env vars, config files); Secret stores sensitive tokens (better yet, use Workload Identity for GCP auth!).",
            "startupProbe: Delays liveness/readiness checks while slow containers initialize (e.g. loading a 10 GB model).",
            "readinessProbe: Gates Service traffic! Failing removes the Pod IP from Load Balancer Endpoints without restarting it.",
            "livenessProbe: Detects deadlocked processes and triggers kubelet to kill & restart the container."
          ],
          flagsOrSyntax: "readinessProbe: { httpGet: { path: /healthz, port: 8080 }, periodSeconds: 10 }",
          pricingImpact: "Proper readinessProbes guarantee zero dropped HTTP 502 errors during rolling deploys and autoscaling.",
          trap: "Omitting readinessProbe during rolling updates — traffic hits containers before they finish listening, causing 5xx spikes!"
        },
        {
          id: "k8s-networking-gateway-neg",
          level: "Expert",
          category: "Networking",
          title: "Services, CoreDNS, Gateway API / Ingress, NEGs & Dataplane V2",
          analogy: "Pod IPs change daily; a Service is your permanent phone number; Container-Native NEGs route callers straight to the right Pod without forwarding hops.",
          details: [
            "Namespaces & CoreDNS provide internal DNS: <svc>.<namespace>.svc.cluster.local.",
            "Services: ClusterIP (internal default), NodePort (static 30000–32767 on nodes), LoadBalancer (external or Internal L4 LB via annotation).",
            "Gateway API (modern standard) & Ingress (L7 HTTP/HTTPS): Single Cloud Load Balancer routing /api -> api-svc with managed TLS & Cloud Armor WAF.",
            "Container-Native Load Balancing (NEGs): GCP LB sends packets directly to Pod VPC Alias IPs (skipping extra kube-proxy hops!).",
            "Dataplane V2 (eBPF/Cilium): Kernel-fast routing + NetworkPolicy enforcement ('only frontend Pods may reach api:8080')."
          ],
          flagsOrSyntax: "gcloud container clusters create ... --enable-dataplane-v2",
          pricingImpact: "Sharing 1 Gateway/Ingress across 20 services avoids creating 20 separate $18+/mo external Load Balancers!",
          trap: "Creating type: LoadBalancer on every internal microservice instead of ClusterIP behind one shared Gateway/Ingress."
        },
        {
          id: "k8s-storage-csi",
          level: "Intermediate",
          category: "Storage & AI Data",
          title: "GKE Volumes: emptyDir, Hyperdisk PVCs, Filestore & gcsfuse CSI",
          analogy: "emptyDir is a whiteboard erased on Pod exit; Hyperdisk PVC is a personal hard drive; gcsfuse streams TB of GCS files without copying.",
          details: [
            "emptyDir: Temporary scratch folder tied to a single Pod lifetime.",
            "PersistentVolumeClaim (PVC): Dynamically provisions durable block storage via StorageClass (hyperdisk-balanced for v4 nodes, premium-rwo, standard-rwo) for ReadWriteOnce StatefulSets.",
            "Filestore CSI: Shared POSIX NFS ReadWriteMany storage mounted across many Pods concurrently.",
            "Cloud Storage FUSE CSI Driver (gcsfuse): Mounts GCS buckets directly inside Pods as /data — ideal for streaming LLM weights (vLLM/Ray) from GCS Anywhere Cache without giant disks!"
          ],
          flagsOrSyntax: "csi: { driver: gcsfuse.csi.storage.gke.io, volumeAttributes: { bucketName: my-models } }",
          pricingImpact: "Using gcsfuse CSI + Anywhere Cache avoids provisioning expensive multi-TB block disks on every inference Pod.",
          trap: "Leaving PVC ReclaimPolicy on Retain after deleting a StatefulSet leaves orphaned Hyperdisks billing forever."
        },
        {
          id: "k8s-autoscaling-requests",
          level: "Expert",
          category: "Autoscaling",
          title: "Autoscaling Trilogy (HPA, VPA, Cluster Autoscaler/NAP) & Requests vs Limits",
          analogy: "HPA hires more cashiers; VPA gives a cashier a bigger register; Cluster Autoscaler builds more checkout lanes when the store is full.",
          details: [
            "HPA (Horizontal Pod Autoscaler): Scales Pod replicas (2 -> 50) based on CPU, RAM, or custom RPS/PubSub metrics.",
            "VPA (Vertical Pod Autoscaler): Adjusts Pod CPU/RAM requests based on usage history.",
            "Cluster Autoscaler / Node Auto-Provisioning (NAP): Adds/removes GCE VM nodes when HPA creates Pending Pods that can't fit (automatic in Autopilot!).",
            "Scheduler places Pods strictly by requests (not limits!). Exceeding memory limit causes OOMKilled (Exit 137); exceeding CPU limit throttles CPU."
          ],
          flagsOrSyntax: "kubectl autoscale deployment web-demo --min=2 --max=20 --cpu-percent=70",
          pricingImpact: "Over-inflating CPU/RAM requests (asking 2000m when using 150m) wastes 85%+ of your Autopilot or Standard bill!",
          trap: "Running HPA and VPA both auto-scaling CPU on the same Deployment — they fight in an infinite loop! Keep VPA in updateMode: 'Off' for sizing insights."
        },
        {
          id: "k8s-autopilot-vs-standard",
          level: "Expert",
          category: "Cluster Modes & AI",
          title: "GKE Autopilot vs GKE Standard (+ AI GPUs/TPUs & Workload Identity)",
          analogy: "Autopilot is managed per-Pod Kubernetes with zero idle node waste; Standard gives bare-metal keys to every node pool and GPU/TPU.",
          details: [
            "GKE Autopilot (Recommended Default): Bills strictly per Pod CPU/RAM/storage requests ($0 node headroom waste), Google manages/patches/CIS-hardens nodes, supports Spot Pods & L4/A100/H100 GPUs.",
            "GKE Standard: Bills per GCE VM node-hour (even if empty!). Gives exact control over N4, C4A (Axion ARM), A4 (Blackwell B200), Cloud TPU v5e/v6e slices, custom DaemonSets & sysctls.",
            "Workload Identity Federation: Binds K8s ServiceAccount -> GCP IAM ServiceAccount (short-lived OIDC tokens, zero JSON key Secrets!).",
            "Private Clusters (--enable-private-nodes) + Cloud NAT + Spot Pods (cloud.google.com/gke-spot: 'true' for 60–91% savings) + Release Channels (Rapid / Regular / Stable)."
          ],
          flagsOrSyntax: "gcloud container clusters create-auto prod-autopilot --region=us-central1 --release-channel=regular --enable-private-nodes",
          pricingImpact: "1st Autopilot or Zonal cluster waives $73/mo fee. Compute Flexible CUDs (~28–46% off) apply to BOTH Autopilot Pods and Standard nodes!",
          trap: "1) Leaving Standard GPU pools at min-nodes=2 idle overnight. 2) Cross-zone Pod chatter costing ~$0.01/GB (enable Topology Aware Routing!)."
        },
        {
          id: "k8s-triage-cheatsheet",
          level: "Intermediate",
          category: "Troubleshooting",
          title: "5-Second Pod Failure Triage (Pending, ImagePullBackOff, CrashLoopBackOff, OOMKilled)",
          analogy: "Four status codes explain 95% of broken Kubernetes deployments.",
          details: [
            "Pending: Not enough CPU/RAM/GPU on existing nodes or unbound PVC -> run kubectl describe pod <name> and inspect Events.",
            "ImagePullBackOff: Bad container tag/registry URL or missing roles/artifactregistry.reader permission.",
            "CrashLoopBackOff: Container boots and exits non-zero -> inspect previous crash logs with kubectl logs <name> --previous.",
            "OOMKilled (Exit Code 137): Process exceeded resources.limits.memory -> increase memory limit or fix leak."
          ],
          flagsOrSyntax: "kubectl describe pod <name>  |  kubectl logs <name> --previous  |  kubectl top pods",
          pricingImpact: "Fixing CrashLoopBackOff & OOMKilled loops immediately saves wasted node autoscaling and retries.",
          trap: "Checking current kubectl logs on a crashing Pod without --previous misses the actual crash stack trace!"
        }
      ]
    },
    {
      id: "storage",
      name: "Cloud Storage (GCS)",
      badge: "Pillar 3",
      moduleId: "03-storage",
      color: "green",
      tagline: "Serverless Object Storage, Storage Classes, Autoclass, HNS, Dual/Multi-Region Turbo, Anywhere Cache, UBLA, Soft Delete & Signed URLs",
      cards: [
        {
          id: "gcs-block-file-object",
          level: "Noob",
          category: "Core Model",
          title: "Block (Hyperdisk) vs File (Filestore) vs Object (Cloud Storage)",
          analogy: "Block is your laptop's internal SSD; File is a shared office NAS folder; Object (GCS) is an infinite valet warehouse accessed by ticket URL.",
          details: [
            "Block (Hyperdisk): Fixed GB/IOPS attached to 1 VM or GKE StatefulSet for OS boot & live databases (Postgres/MySQL).",
            "File (Filestore): Shared POSIX NFS drive (/mnt/shared) mounted concurrently across VMs or GKE ReadWriteMany Pods.",
            "Object (Cloud Storage): Serverless gs://bucket/object storage scaling automatically from 1 byte to exabytes over HTTPS REST/gRPC.",
            "Delivers 11 nines (99.999999999%) durability via distributed erasure coding and serves as the shared data lake for Compute Engine, GKE, BigQuery, and Vertex AI."
          ],
          flagsOrSyntax: "gs://acme-prod-ml-datasets-us/raw/2026/sales.parquet",
          pricingImpact: "Zero capacity pre-allocation: pay strictly for actual GB stored, operations, and egress.",
          trap: "Trying to run a transactional SQLite/Postgres database inside GCS (or gcsfuse) — objects are immutable and lack POSIX atomic byte locking."
        },
        {
          id: "gcs-architecture-hns",
          level: "Intermediate",
          category: "Architecture",
          title: "Global Namespace, Immutability, Strong Consistency & Hierarchical Namespace (HNS)",
          analogy: "In a default bucket, '2026/sales.csv' is just a long sticker name; HNS builds real physical folders so moving 1M files happens in milliseconds.",
          details: [
            "Globally Unique Bucket Names: Shared across ALL GCP customers globally — prefix with org/project/region (avoid secrets in names).",
            "Immutable Objects: You cannot edit line 5 in place; overwrite with a new object version or compose chunks.",
            "Strong Global Consistency: Immediate read-after-write consistency globally for creates, overwrites, deletes, and IAM.",
            "Hierarchical Namespace (--enable-hierarchical-namespace at creation!): Real directory objects, atomic O(1) folder mv/renames (instead of 1M copy+deletes), and higher QPS for AI/Spark/BigLake."
          ],
          flagsOrSyntax: "gcloud storage buckets create gs://my-lake --location=us-central1 --uniform-bucket-level-access --enable-hierarchical-namespace",
          pricingImpact: "HNS eliminates millions of Class A copy+delete operation fees during directory renames in data lakes.",
          trap: "Forgetting --enable-hierarchical-namespace at bucket creation — it cannot be toggled onto an existing flat bucket afterward!"
        },
        {
          id: "gcs-classes-early-deletion",
          level: "Intermediate",
          category: "Storage Classes",
          title: "Standard, Nearline, Coldline, Archive & The Early Deletion Trap",
          analogy: "All 4 classes fetch files in milliseconds like the same express elevator — you just trade cheaper monthly rent for minimum stay rules.",
          details: [
            "Standard ($0.020/GB US Regional): 0-day minimum, $0 retrieval. Hot data, web assets, active AI datasets.",
            "Nearline ($0.010/GB): 30-day minimum, ~$0.01/GB retrieval. Accessed ~once/month.",
            "Coldline ($0.004/GB): 90-day minimum, ~$0.02/GB retrieval. Accessed ~once/quarter (DR/audits).",
            "Archive ($0.0012/GB): 365-day minimum, ~$0.05/GB retrieval — STILL millisecond first-byte latency (unlike AWS Glacier 12–48h restores!)."
          ],
          flagsOrSyntax: "--default-storage-class=STANDARD  |  NEARLINE  |  COLDLINE  |  ARCHIVE",
          pricingImpact: "Archive is 94% cheaper per GB than Standard, but reading 10 TB from Archive costs ~$500 in retrieval fees!",
          trap: "EARLY DELETION TRAP: Deleting or overwriting 10 TB in Archive on Day 10 STILL bills you for the remaining 355 days!"
        },
        {
          id: "gcs-autoclass",
          level: "Intermediate",
          category: "Automation",
          title: "Autoclass & Automated JSON Lifecycle Rules",
          analogy: "Autoclass is an automatic closet organizer moving winter coats to deep storage and bringing them forward free when you wear them.",
          details: [
            "Autoclass (--enable-autoclass): Tracks last-accessed timestamp per object, moves cold objects Standard -> Nearline -> Coldline -> Archive, and promotes back to Standard on read with $0 retrieval & $0 early-deletion fees!",
            "Autoclass Trade-off: Charges a small monthly management fee per 1,000 objects.",
            "Lifecycle Policies (JSON): Free rule-based transitions (e.g. age:30 -> NEARLINE, age:90 -> ARCHIVE, age:365 -> Delete, or numNewerVersions:3 -> Delete noncurrent versions)."
          ],
          flagsOrSyntax: "gcloud storage buckets update gs://my-bucket --enable-autoclass  |  --lifecycle-file=lifecycle.json",
          pricingImpact: "Autoclass removes guessing on unpredictable workloads; Lifecycle rules avoid Autoclass's per-object fee on billions of tiny files.",
          trap: "Putting billions of tiny 1 KB JSON files under Autoclass (per-object fee exceeds storage savings!) — batch tiny files into Parquet/tar shards first."
        },
        {
          id: "gcs-locations-turbo",
          level: "Intermediate",
          category: "Locations & HA",
          title: "Region vs Dual-Region (Turbo Replication) vs Multi-Region",
          analogy: "Keep your ingredients in the same kitchen (Region) as your stove (GCE/GKE/BigQuery/Vertex) unless serving global customers.",
          details: [
            "Region (e.g. us-central1): 99.99% SLA (Standard). Lowest cost and $0 cross-region transfer when GCE/GKE/BigQuery/Vertex AI run in the same region.",
            "Dual-Region (e.g. us-central1 + us-east1): Active-active compliance + regional failover with optional Turbo Replication (15-minute RPO SLA for 99.9% of new objects!).",
            "Multi-Region (US, EU, ASIA): Replicated across a continent (Standard ~$0.026/GB) for direct global user downloads or Cloud CDN origins."
          ],
          flagsOrSyntax: "--location=us-central1  (or Dual-region w/ --placement=us-central1,us-east1)",
          pricingImpact: "Putting internal ML/BigQuery lakes in US Multi-Region adds ~30% storage cost AND risks cross-region data read fees.",
          trap: "Creating an internal Vertex AI / BigQuery dataset bucket in Multi-Region US instead of matching your compute Region (us-central1)."
        },
        {
          id: "gcs-performance-cache-fuse",
          level: "Expert",
          category: "AI & High-Throughput",
          title: "Anywhere Cache, Parallel Composite Uploads & Cloud Storage FUSE (gcsfuse)",
          analogy: "Anywhere Cache puts an ultra-fast SSD fridge right beside 50 hungry GPU chefs so nobody walks to the warehouse repeatedly.",
          details: [
            "Anywhere Cache: Deploys a zonal NVMe SSD read cache next to GCE/GKE/Vertex AI compute — cuts read latency up to 70% and eliminates repeat remote read fees.",
            "Parallel Composite Uploads: gcloud storage cp chunks massive files (100 GB checkpoints), uploads in parallel, and composes them server-side.",
            "Cloud Storage FUSE (gcsfuse): Mounts a GCS bucket as /mnt/gcs inside GCE, GKE Pods (CSI), or Vertex AI training containers so Python scripts open files cleanly."
          ],
          flagsOrSyntax: "gcloud storage cp -r ./dataset/ gs://my-ml-lake/raw/  |  gcsfuse my-bucket /mnt/gcs",
          pricingImpact: "Anywhere Cache eliminates multi-region or repeated network bottlenecks when 10–100+ GPUs train over epochs.",
          trap: "Running millions of tiny 1 KB writes (Class A ops = ~$0.05 per 10K ops = $500 per 100M files!) or random-write DBs over gcsfuse."
        },
        {
          id: "gcs-security-softdelete-worm",
          level: "Expert",
          category: "Security & Governance",
          title: "UBLA, PAP, Signed URLs, Versioning, Soft Delete, Bucket Lock (WORM) & Encryption",
          analogy: "UBLA + PAP lock all doors, Signed URLs issue 15-minute VIP passes, Soft Delete is a 7-day safety net, and Bucket Lock seals compliance concrete.",
          details: [
            "UBLA (Uniform Bucket-Level Access): Disables legacy per-object ACLs and enforces 100% IAM access.",
            "Public Access Prevention (PAP): Blocks accidental allUsers/allAuthenticatedUsers exposure.",
            "Signed URLs: Time-limited cryptographic URLs letting browsers upload/download GBs directly to private GCS without proxying through your API!",
            "Object Versioning & Soft Delete (7–90d default): Protects against accidental rm -r or ransomware.",
            "Bucket Lock / Object Retention (WORM): Un-deletable compliance lock — even Project Owners and Google Support cannot delete early once locked!",
            "Encryption: GMEK (default Google-managed) -> CMEK (Cloud KMS) -> CSEK (caller-supplied raw key)."
          ],
          flagsOrSyntax: "gcloud storage sign-url gs://bucket/file.pdf --duration=15m --impersonate-service-account=signer@proj.iam.gserviceaccount.com",
          pricingImpact: "SOFT DELETE TRAP: Deleted scratch files stay in Soft Delete for 7 days and STILL bill for storage! Set --soft-delete-duration=0 on scratch buckets.",
          trap: "Forgetting noncurrent Object Versions or 7-day Soft Delete on high-churn temp buckets, causing stealth 2x–10x storage bills."
        },
        {
          id: "gcs-migration-egress",
          level: "Intermediate",
          category: "Data Transfer & Egress",
          title: "gcloud storage vs gsutil, Storage Transfer Service (STS), Transfer Appliance & Egress",
          analogy: "Move <10 TB with parallel gcloud storage, 10 TB–PB with serverless STS, and slow-internet 100 TB+ by shipping Google's encrypted rack.",
          details: [
            "Always prefer gcloud storage (cp, rsync, ls -L, du, sign-url) over legacy gsutil — vastly faster parallel architecture and unified auth.",
            "Storage Transfer Service (STS): Serverless scheduled transfer from AWS S3, Azure Blob, HTTP, or on-prem (10 TB to Petabytes) with throttling & checksums.",
            "Transfer Appliance: Google ships a ruggedized encrypted server rack for 100 TB+ migrations with slow/no internet.",
            "Internet Egress (~$0.12/GB direct) can cost as much as storing 100 TB — front public assets with Cloud CDN!"
          ],
          flagsOrSyntax: "gcloud storage rsync ./local gs://my-bucket/mirror --delete-unmatched-destination-objects",
          pricingImpact: "50 TB direct internet video egress ≈ $6,000/mo unless offloaded via Cloud CDN cache hits.",
          trap: "Serving heavy public media straight from GCS without Cloud CDN, or using slow legacy single-threaded gsutil commands."
        }
      ]
    },
    {
      id: "bigquery",
      name: "BigQuery",
      badge: "Pillar 4",
      moduleId: "04-bigquery",
      color: "amber",
      tagline: "Serverless Petabyte OLAP, Colossus + Capacitor + Dremel, Partitioning, Clustering, Editions Slots, Physical Storage, Time Travel & BigLake",
      cards: [
        {
          id: "bq-oltp-olap-capacitor",
          level: "Noob",
          category: "Core Architecture",
          title: "Row OLTP vs Columnar Capacitor OLAP (Why SELECT * Burns Cash)",
          analogy: "Row DBs store every item in one receipt together; BigQuery stores all prices in one column drawer and all countries in another so queries skip 98% of disk.",
          details: [
            "OLTP (Postgres/Cloud SQL) stores row-by-row for fast single-order lookups; chokes summing 50 billion rows.",
            "OLAP (BigQuery) is 100% serverless: zero clusters, zero VACUUM/indexes, $0 idle compute on On-Demand, scales 10 MB -> 10 PB.",
            "Capacitor Columnar Format compresses repeated column values tightly and reads ONLY the columns listed in your SELECT!",
            "Project -> Dataset (locks geographic region!) -> Table / View / Materialized View / Model."
          ],
          flagsOrSyntax: "SELECT country, SUM(revenue) FROM `proj.analytics.events` WHERE event_date = '2026-12-01' GROUP BY 1",
          pricingImpact: "Selecting 2 of 100 columns skips 98% of bytes scanned = 98% lower On-Demand cost.",
          trap: "SELECT * FROM big_table LIMIT 5 STILL scans ALL columns across the table ($6.25/TiB)! LIMIT does NOT reduce cost — use free Table Preview!"
        },
        {
          id: "bq-dremel-colossus-jupiter",
          level: "Intermediate",
          category: "Internals",
          title: "Separated Compute & Storage: Colossus, Dremel, Borg & Jupiter",
          analogy: "Borg loans your SQL query 1,000 Dremel workers for 3 seconds to read Colossus files over Jupiter's petabit highway, then reclaims them.",
          details: [
            "Colossus: Google's distributed filesystem storing Capacitor columnar files redundantly.",
            "Dremel: Compiles GoogleSQL into an execution tree (Root -> Mixers -> Leaf Slots) processing billions of rows in parallel.",
            "Borg: Assigns temporary Slots (vCPU + RAM units) in milliseconds on demand and returns them immediately.",
            "Jupiter: 1+ Tbps/rack petabit fabric decoupling storage from compute with zero local-disk bottlenecks.",
            "Cross-region SQL JOINs (US dataset joined directly to europe-west1 dataset) are NOT allowed in standard BigQuery SQL."
          ],
          flagsOrSyntax: "bq mk --dataset --location=US my_project:analytics",
          pricingImpact: "Compute and storage scale and bill completely independently ($0 idle compute on On-Demand).",
          trap: "Creating half your datasets in US Multi-Region and half in us-central1, making direct SQL JOINs fail."
        },
        {
          id: "bq-partition-cluster-struct",
          level: "Intermediate",
          category: "Speed & Cost Weapons",
          title: "Partitioning, Clustering & Nested STRUCT / ARRAY",
          analogy: "Partitioning puts each day in its own cabinet drawer; Clustering alphabetizes folders inside; STRUCT/ARRAY keeps order items in one folder so no JOIN shuffle is needed.",
          details: [
            "Partitioning: Splits table by DATE/TIMESTAMP, _PARTITIONTIME, or integer range (max 10,000 partitions). Always set require_partition_filter = TRUE!",
            "Clustering: Sorts up to 4 high-cardinality columns (CLUSTER BY country, user_id) inside every partition with FREE automatic background re-clustering.",
            "Nested & Repeated Fields (ARRAY<STRUCT<...>>): Denormalizes 1-to-many child tables into one row — 5–10x faster queries with zero giant JOIN shuffles!",
            "Views (re-run SQL every time) vs Materialized Views (pre-computed incremental aggregations + Smart Tuning that silently redirects base-table queries!)."
          ],
          flagsOrSyntax: "PARTITION BY event_date CLUSTER BY country, user_id OPTIONS (require_partition_filter = TRUE)",
          pricingImpact: "Pruning 999 of 1,000 daily partitions turns a $62.50 scan (10 TB) into a $0.06 scan (10 GB)!",
          trap: "Wrapping partition columns in functions (WHERE EXTRACT(YEAR FROM event_date) = 2026) defeats partition pruning — filter directly: event_date >= '2026-01-01'!"
        },
        {
          id: "bq-compute-pricing",
          level: "Expert",
          category: "Compute Pricing",
          title: "On-Demand ($6.25/TiB) vs BigQuery Editions (Standard, Enterprise, Enterprise Plus)",
          analogy: "Pay per mile scanned (On-Demand) when exploring lightly, or rent a dedicated autoscaling bus fleet (Editions Slots) for constant BI dashboards.",
          details: [
            "On-Demand: $6.25 per TiB scanned (First 1 TiB/month FREE), dynamically loans up to ~2,000 slots. Ideal under ~200 TiB/mo scanned.",
            "Standard Edition (~$0.04/slot-hr): Autoscaling slots up to 1,600 (1-min min, per-second billing; no 1-yr/3-yr CUDs).",
            "Enterprise Edition (~$0.06/slot-hr + 1-yr/3-yr CUDs): Production BI, baseline + autoscaling slots, column/row governance, BI Engine, cross-region DR.",
            "Enterprise Plus (~$0.10/slot-hr): Highest SLA, CMEK, strict regulated global failover."
          ],
          flagsOrSyntax: "bq query --use_legacy_sql=false --dry_run 'SELECT ...'  |  --maximum_bytes_billed=10737418240",
          pricingImpact: "At 500 TiB/mo scanned, On-Demand costs $3,118.75/mo vs Enterprise 100 slots (8h/d) ≈ $1,440/mo!",
          trap: "Leaving heavy Looker BI dashboards on On-Demand or forgetting --maximum_bytes_billed / project Custom Quotas to block runaway queries."
        },
        {
          id: "bq-storage-physical-logical",
          level: "Expert",
          category: "Storage Pricing",
          title: "Active vs 90-Day Long-Term Storage & Logical vs Physical Compression Billing",
          analogy: "BigQuery vacuums your tables 4x–10x smaller on disk — Physical billing lets you pay for the tiny compressed bag instead of the fluffy uncompressed pile!",
          details: [
            "First 10 GiB/month FREE.",
            "90-Day Automatic ~50% Drop: Any table or INDIVIDUAL PARTITION untouched for 90 consecutive days automatically drops ~50% in storage price (appending today does NOT reset yesterday's partition clock!).",
            "Logical Billing (Default, ~$0.020–$0.023/GiB Active): Bills uncompressed data size.",
            "Physical Billing (~$0.04/GiB Active, ~$0.02/GiB Long-term): Bills COMPRESSED Capacitor bytes + Time Travel bytes.",
            "Since JSON/log tables compress 4x–10x (>2x breakeven), switching datasets to PHYSICAL saves 50–80% on storage!"
          ],
          flagsOrSyntax: "bq update --storage_billing_model=PHYSICAL my_project:analytics",
          pricingImpact: "Check INFORMATION_SCHEMA.TABLE_STORAGE compression ratio first — >2x compression guarantees huge savings (watch Time Travel bytes on high-churn tables!).",
          trap: "Running TRUNCATE + full reload every hour under Physical billing balloons Time Travel bytes (charged at Physical rates!)."
        },
        {
          id: "bq-ecosystem-timetravel-biglake",
          level: "Expert",
          category: "Ecosystem",
          title: "Ingestion (bq load vs Storage Write API), Time Travel, BI Engine, BigLake, BQML & BigFrames",
          analogy: "Free bulk truck loading, a 7-day SQL rewind dial, in-RAM BI turbo, open-lake querying on GCS, and SQL-native AI.",
          details: [
            "Batch load from GCS (bq load Parquet/Avro/CSV) is FREE! Streaming uses gRPC Storage Write API (first 2 TB/mo FREE, exactly-once delivery, seconds latency).",
            "Time Travel (2–7 days) + Fail-Safe (+7d): Restore accidentally deleted rows with FOR SYSTEM_TIME AS OF TIMESTAMP_SUB(...).",
            "BI Engine: In-memory vectorized RAM cache giving sub-second Looker / Tableau / Power BI responses.",
            "BigLake & BigQuery Omni: Query Apache Iceberg, Delta Lake, and Parquet directly in GCS (or S3/Azure) with column/row security and zero copying.",
            "BQML & Gemini SQL (ML.GENERATE_TEXT) + BigFrames (bigframes.pandas runs pandas/sklearn code on 100 TB inside BigQuery)."
          ],
          flagsOrSyntax: "SELECT * FROM `proj.ds.orders` FOR SYSTEM_TIME AS OF TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 2 HOUR)",
          pricingImpact: "Batch loads from GCS cost $0; Time Travel rescues broken pipelines in seconds with zero backup restores.",
          trap: "Using legacy streaming insertAll or duplicating 200 TB of GCS Parquet into BigQuery when BigLake queries it in place."
        },
        {
          id: "bq-security-golden-rules",
          level: "Expert",
          category: "Security & Rules",
          title: "Authorized Views, Policy Tags, Dynamic Masking, Row-Level Security & SQL Rules",
          analogy: "Let 500 analysts share one table while EU managers see EU rows and interns see masked ***-**-1234 SSNs.",
          details: [
            "Authorized Views / Authorized Datasets share aggregated KPIs without exposing raw PII tables.",
            "Column-Level Policy Tags & Dynamic Data Masking automatically return NULL, hashed values, or masked strings to unauthorized readers.",
            "Row-Level Access Policies (CREATE ROW ACCESS POLICY) restrict rows per IAM group.",
            "Golden Rules: Never SELECT *, always --dry_run, filter directly on partition cols, use APPROX_COUNT_DISTINCT() on billion-row distincts, avoid un-limited ORDER BY inside CTEs."
          ],
          flagsOrSyntax: "CREATE ROW ACCESS POLICY eu_only ON analytics.orders GRANT TO ('group:eu-team@co.com') FILTER USING (region = 'EU');",
          pricingImpact: "Enforcing require_partition_filter + --maximum_bytes_billed + APPROX_COUNT_DISTINCT prevents surprise bills and slot starvation.",
          trap: "Using exact COUNT(DISTINCT user_id) across 50B rows or cross-joining unaggregated giant tables."
        }
      ]
    },
    {
      id: "vertex",
      name: "Vertex AI",
      badge: "Pillar 5",
      moduleId: "05-vertex",
      color: "rose",
      tagline: "Two-Wing AI Factory: Model Garden, Gemini, Context Caching, Batch 50%, RAG/Vector Search, Agent Engine, Feature Store & Spot GPU/TPU MLOps",
      cards: [
        {
          id: "vertex-factory-vocab",
          level: "Noob",
          category: "Core Mental Model",
          title: "The Unified Two-Wing AI Factory & 5 Core AI Terms",
          analogy: "One roof linking your GCS/BigQuery data directly to Serverless GenAI APIs (Wing 1) and Custom MLOps Pipelines (Wing 2).",
          details: [
            "Wing 1 (GenAI & Agents): Serverless Gemini APIs, Model Garden, Grounding, Vector Search, Agent Engine — zero GPUs to manage, $0 idle!",
            "Wing 2 (Custom MLOps): Workbench, Feature Store, Custom GPU/TPU Training, Pipelines, Model Registry, Prediction Endpoints.",
            "5 Key Terms: Training (learning patterns on heavy compute) | Inference (answering live requests fast) | Fine-Tuning (adapting weights to domain style) | Embeddings (turning text/media into meaning vectors) | RAG (injecting private search facts into prompts)."
          ],
          flagsOrSyntax: "genai.Client(vertexai=True, project=os.environ['GOOGLE_CLOUD_PROJECT'], location='us-central1')",
          pricingImpact: "Start on Wing 1 serverless Gemini Flash ($0 idle) before renting 24/7 GPU nodes (~$2,300+/mo!).",
          trap: "Renting 24/7 GPU instances just to serve low/medium LLM chat traffic that Serverless Gemini Flash handles for pennies."
        },
        {
          id: "vertex-model-garden-gemini",
          level: "Intermediate",
          category: "GenAI Stack",
          title: "Model Garden (200+ Models), Structured JSON & Model Routing",
          analogy: "One unified marketplace offering Google's Gemini/Imagen/Veo, partner Claude MaaS, and self-hosted Llama — with strict JSON guarantees.",
          details: [
            "1st-Party Google: Gemini (1M–2M multimodal text/code/image/video/audio), Gemma (open weights), Imagen (images), Veo (video), Chirp (speech), Embeddings.",
            "Partner MaaS (Serverless): Anthropic Claude, Mistral, AI21 billed on your GCP invoice with zero prompt training.",
            "Open-Weights (One-Click Self-Hosted): Meta Llama, DeepSeek, Qwen, Whisper deployed onto GPUs/TPUs inside your VPC.",
            "Controlled Generation (response_schema with Pydantic) guarantees valid JSON; route 85% of fast tasks to Gemini Flash and hard reasoning to Pro."
          ],
          flagsOrSyntax: "config=types.GenerateContentConfig(response_mime_type='application/json', response_schema=PillarPick)",
          pricingImpact: "Routing simple extraction/classification to Gemini Flash instead of Pro cuts LLM bills up to 10x.",
          trap: "Parsing LLM markdown output with brittle regex instead of strict Pydantic response_schema."
        },
        {
          id: "vertex-caching-batch-pt",
          level: "Expert",
          category: "GenAI Cost Levers",
          title: "Context Caching, Batch Prediction (~50% Off) & Provisioned Throughput",
          analogy: "Upload your 100-page handbook once (Context Caching), run overnight piles at half price (Batch), or reserve express lanes (PT).",
          details: [
            "Context Caching: Cache a large repeated prompt prefix (100K-token codebase, system manual, or video) so follow-up calls pay a fraction of input token cost with faster TTFT.",
            "Batch Prediction: Submit JSONL files from GCS or BigQuery tables asynchronously (e.g. 500K ticket summaries overnight) for ~50% token discount!",
            "Provisioned Throughput (PT): Subscription reservation guaranteeing steady tokens-per-second with zero 429 Resource Exhausted rate limits."
          ],
          flagsOrSyntax: "batch_job = client.batches.create(model='gemini-2.5-flash', src='gs://bucket/prompts.jsonl')",
          pricingImpact: "Batch API + Context Caching + Flash routing regularly reduce production GenAI token bills by 50–80%.",
          trap: "Sending 500,000 offline classification rows through real-time synchronous calls instead of 50%-off Batch Prediction."
        },
        {
          id: "vertex-grounding-search-agents",
          level: "Intermediate",
          category: "RAG & Agentic Stack",
          title: "Grounding, Vertex AI Search, Agent Engine, Rapid Eval & Model Armor",
          analogy: "Give Gemini live citations, turnkey enterprise PDF search, multi-step tool memory, and automated safety grading.",
          details: [
            "Grounding with Google Search: Verifies facts against live web results and returns clickable citations.",
            "Vertex AI Search (Turnkey RAG): Point at GCS, BigQuery, Confluence, or websites — auto-chunks, embeds, hybrid-searches, and respects enterprise user ACLs.",
            "Vertex AI Agent Engine: Managed runtime for ADK / LangGraph / CrewAI / LlamaIndex agents with tool execution, Sessions & Memory Bank, and tracing.",
            "Rapid Evaluation Service (pointwise/pairwise LLM-as-a-judge) + Model Armor (prompt-injection & PII safety shields)."
          ],
          flagsOrSyntax: "Vertex AI Search / Agent Engine (runtime billed per vCPU-hr + GiB-hr + LLM tokens)",
          pricingImpact: "Grounding with Google Search adds per-1,000-call fees on top of tokens — trigger it selectively as a tool only when fresh web facts are needed!",
          trap: "Leaving Google Search Grounding turned on unconditionally for every greeting and internal chat turn."
        },
        {
          id: "vertex-vector-search-cost",
          level: "Expert",
          category: "Embeddings & Vector Search",
          title: "Vector Search (ScaNN Hybrid) vs BigQuery VECTOR_SEARCH (Small vs Large Rule)",
          analogy: "Don't rent a 24/7 stadium (Vector Search nodes) for a 50-person book club (<100K docs) — use BigQuery VECTOR_SEARCH first!",
          details: [
            "Embed text/images with text-embedding-005 (or multimodal embeddings).",
            "Vertex AI Vector Search: Powered by Google ScaNN algorithm for millisecond nearest-neighbor search across millions–billions of vectors, supporting streaming updates & Hybrid Search (semantic + BM25 filters).",
            "Small/Medium Rule (<100K–1M docs): Run VECTOR_SEARCH directly inside BigQuery or use turnkey Vertex AI Search to avoid 24/7 index node bills!"
          ],
          flagsOrSyntax: "client.models.embed_content(model='text-embedding-005', contents=[...])",
          pricingImpact: "Deployed Vector Search Index Endpoints bill 24/7 per serving node-hour EVEN AT 0 QPS!",
          trap: "Deploying dedicated Vector Search serving nodes for a 15,000-PDF startup prototype and burning hundreds of dollars/mo idle."
        },
        {
          id: "vertex-mlops-skew-spot",
          level: "Expert",
          category: "Custom MLOps",
          title: "Workbench, AutoML, Feature Store (Anti-Skew), Spot Training, Pipelines & Canary Endpoints",
          analogy: "Feature Store ensures training and production compute the exact same math; Spot + GCS checkpoints cut GPU training bills 60–70%.",
          details: [
            "Workbench & Colab Enterprise: VPC-isolated JupyterLab notebooks — ALWAYS enable Auto-Idle Shutdown (e.g. 60 mins)!",
            "Feature Store: Solves Training-Serving Skew by computing features once in BigQuery and serving identical definitions to batch training & <10ms online endpoints.",
            "Custom Training + Vizier Tuning: Package PyTorch/JAX containers, run on Spot GPUs/TPUs (60–70% off) with periodic GCS Checkpointing (plus GCS HNS + Anywhere Cache!).",
            "Pipelines (Managed Kubeflow DAGs) + ML Metadata lineage -> Model Registry -> Online Endpoints (95%/5% canary splits + Feature Drift Monitoring).",
            "AutoML offers no-code baselines, though BigQuery ML XGBoost is often far cheaper for tabular churn/fraud/forecasting."
          ],
          flagsOrSyntax: "scheduling: { strategy: 'SPOT' } + GCS checkpoint directory + Workbench idleShutdownTimeout=3600s",
          pricingImpact: "Spot Custom Training + 60m Workbench idle stop + BQML for tabular problems prevent 70%+ of classic MLOps overspend.",
          trap: "Leaving Workbench GPU notebooks or test Model Endpoints running all weekend at $3–$10+/hr with zero requests."
        },
        {
          id: "vertex-hardware-security",
          level: "Expert",
          category: "Hardware & Enterprise Security",
          title: "AI Hardware Selection & Enterprise Zero-Retention Security (VPC-SC, CMEK, Residency)",
          analogy: "Banks trust Vertex AI because prompts never train public models and VPC Service Controls block data from leaving the perimeter.",
          details: [
            "Hardware Guide: Serverless Gemini (standard LLM) -> NVIDIA L4 24GB (budget open-weights) -> H100 / TPU v5e / v6e Trillium (high-throughput serving) -> A4 Blackwell B200 / TPU Ironwood (frontier pre-training) -> BQML / N4/C4A CPU (tabular ML).",
            "Zero Data Training Guarantee: Vertex AI prompts and fine-tuning data are NEVER used to train Google's public models.",
            "VPC Service Controls (VPC-SC): Locks Vertex AI + GCS + BigQuery inside an exfiltration-proof perimeter.",
            "CMEK (Cloud KMS keys) + Regional Data Residency pinning (e.g. us-central1, europe-west1; note Global Endpoints offer higher quota when pinning isn't legally required)."
          ],
          flagsOrSyntax: "VPC Service Controls Perimeter: [aiplatform.googleapis.com, storage.googleapis.com, bigquery.googleapis.com]",
          pricingImpact: "Choosing L4 / TPU v5e or Serverless Flash instead of oversized A100/H100 clusters cuts inference cost dramatically.",
          trap: "Using consumer AI endpoints with sensitive PII/legal PDFs instead of Vertex AI inside VPC-SC."
        }
      ]
    }
  ],

  challenges: [
    // Compute Engine (3)
    {
      id: "ch-gce-1",
      pillar: "Compute Engine",
      playgroundId: "compute",
      difficulty: "Intermediate",
      title: "The Rejected `n4-standard-8` Boot Disk & Surprise Full Bill",
      symptom: "Your CI script runs `gcloud compute instances create api-1 --machine-type=n4-standard-8 --create-disk=type=pd-ssd,size=50` and fails immediately. Later, finance asks why your other `n4` VMs running 24/7 received 0% Sustained Use Discount.",
      question: "What two 4-series rules caused BOTH failures?",
      options: [
        "N4 requires Hyperdisk (e.g. `hyperdisk-balanced`), NOT legacy `pd-ssd`; and 4-series VMs receive NO automatic SUDs (use Flexible or Resource CUDs).",
        "N4 only boots from Cloud Storage buckets, and SUDs only activate after 90 days.",
        "pd-ssd only works on `X4` machines, and you must enable Titanium manually for SUDs.",
        "You forgot to assign an external static IP address."
      ],
      answer: 0,
      explain: "4th-gen Titanium families (N4, C4, C4A, C4D, M4, X4) exclusively support Hyperdisk (never `pd-*`), and automatic SUDs apply only to legacy N1/N2/N2D/C2 — always commit with Compute Flexible or Resource CUDs."
    },
    {
      id: "ch-gce-2",
      pillar: "Compute Engine",
      playgroundId: "compute",
      difficulty: "Noob",
      title: "The Vanished Local SSD Scratch Cache & Stopped VM Bill",
      symptom: "An engineer puts temporary user uploads on a `Local SSD` attached to an `n4` dev VM, stops the VM (`TERMINATED`) for the weekend to save money, and discovers on Monday that all uploads are gone AND GCP still billed for storage + a static IP.",
      question: "Why did the files vanish while charges continued?",
      options: [
        "Local SSD is ephemeral NVMe that wipes permanently when stopped/preempted, while stopped VMs only zero out vCPU/RAM (attached Hyperdisks & static external IPs keep billing).",
        "Stopping a VM automatically deletes Hyperdisk and Local SSD.",
        "GCP deletes Local SSD files every Sunday at midnight regardless of state.",
        "Live Migration formatted the Local SSD."
      ],
      answer: 0,
      explain: "Local SSD data never survives VM stops or Spot preemptions! Meanwhile, `TERMINATED` VMs stop CPU/RAM billing ($0) but attached Hyperdisks, snapshots, and reserved external static IPs still bill monthly."
    },
    {
      id: "ch-gce-3",
      pillar: "Compute Engine",
      playgroundId: "compute",
      difficulty: "Expert",
      title: "Locking Down SSH & Cutting ARM Container Costs",
      symptom: "Security rejects opening port 22 on public IPs for your `C4A` (Google Axion) Linux Docker fleet, and `debian-12` fails to boot on `c4a-standard-4`.",
      question: "Which combination fixes security, outbound apt updates, AND the boot image on C4A?",
      options: [
        "Set `--no-address`, use **Cloud NAT** for outbound updates, SSH via **IAP (`--tunnel-through-iap`)**, and switch image family to `debian-12-arm64`.",
        "Attach ephemeral public IPs, allow `0.0.0.0/0` on port 22, and pick `n4-standard-4`.",
        "Run Windows Server on `c4a-standard-4` with Local SSD.",
        "Disable Shielded Secure Boot and store JSON SSH keys in metadata."
      ],
      answer: 0,
      explain: "`C4A` uses Google Axion ARM64 silicon (`debian-12-arm64` / `linux/arm64` images). Private `--no-address` VMs get safe outbound updates via Cloud NAT and IAM-authenticated SSH over HTTPS via IAP."
    },

    // Kubernetes (GKE) (3)
    {
      id: "ch-k8s-1",
      pillar: "Kubernetes (GKE)",
      playgroundId: "kubernetes",
      difficulty: "Intermediate",
      title: "Rolling Deploy Drops Requests & Pods Loop With Exit Code 137",
      symptom: "During a GKE rollout, users hit brief HTTP 502s while the Python model loader takes 12 seconds to warm up. Later, under spike load, Pods restart repeatedly with `OOMKilled` (`Exit Code 137`).",
      question: "How do you fix BOTH issues cleanly?",
      options: [
        "Add a `readinessProbe` (plus `startupProbe` for slow boot) so Services wait before routing traffic, and raise `resources.limits.memory` to stop `OOMKilled`.",
        "Delete `livenessProbe` and change the Service type to `NodePort`.",
        "Run both HPA and VPA in `Auto` mode scaling CPU together.",
        "Switch the workload to a `DaemonSet` without resource limits."
      ],
      answer: 0,
      explain: "`readinessProbe` keeps booting Pods out of Service load balancing until `/healthz` passes (zero 502s!), while `Exit Code 137` (`OOMKilled`) happens when container RAM exceeds `resources.limits.memory`."
    },
    {
      id: "ch-k8s-2",
      pillar: "Kubernetes (GKE)",
      playgroundId: "kubernetes",
      difficulty: "Expert",
      title: "HPA + VPA Infinite Loop & Pending Pods",
      symptom: "A team enables both HPA and VPA (`updateMode: Auto`) on CPU for `checkout-api`. Replicas oscillate wildly, and new Pods get stuck in `Pending` on a Standard cluster.",
      question: "What is wrong and what happens next?",
      options: [
        "HPA and VPA are fighting over CPU; set VPA to `updateMode: 'Off'` for recommendations only, and verify Cluster Autoscaler / NAP can add GCE nodes for the `Pending` Pods.",
        "Change `ClusterIP` to 20 separate external `LoadBalancer` Services.",
        "Pods in `Pending` always mean an `ImagePullBackOff` error.",
        "Enable `Object Versioning` on the Kubernetes `Namespace`."
      ],
      answer: 0,
      explain: "Never run HPA and VPA both auto-scaling CPU on the same Deployment (use VPA `Off` mode). `Pending` Pods indicate existing nodes are out of requested CPU/RAM so Cluster Autoscaler/NAP must provision nodes."
    },
    {
      id: "ch-k8s-3",
      pillar: "Kubernetes (GKE)",
      playgroundId: "kubernetes",
      difficulty: "Expert",
      title: "Eliminating JSON Keys, Extra Proxy Hops & $1,400/mo Idle Slack",
      symptom: "Your GKE Standard cluster sits at 30% utilization with 20 microservices each exposing `type: LoadBalancer`, storing GCP JSON keys in K8s `Secret`s, and hitting extra node hops.",
      question: "What 4 GKE upgrades modernize security, latency, and cost at once?",
      options: [
        "Move to **GKE Autopilot** (per-Pod billing, $0 slack, 1st free), use **Workload Identity Federation**, share **1 Gateway/Ingress w/ NEGs**, and keep internal Services as `ClusterIP`.",
        "Keep 20 `LoadBalancer` Services, switch to `NodePort`, and double VM node sizes.",
        "Move JSON keys into a `ConfigMap` and disable Dataplane V2.",
        "Run 1 microservice per dedicated `X4` 32 TB RAM GCE VM."
      ],
      answer: 0,
      explain: "GKE Autopilot removes idle node slack; Workload Identity issues keyless OIDC tokens; a single Gateway/Ingress with Container-Native NEGs routes straight to Pod IPs and avoids 20 LB charges."
    },

    // Cloud Storage (3)
    {
      id: "ch-gcs-1",
      pillar: "Cloud Storage",
      playgroundId: "storage",
      difficulty: "Intermediate",
      title: "The $3,000 Surprise Bill After Deleting 20 TB of Temporary Files",
      symptom: "An intern puts 20 TB of temporary ETL intermediates into `ARCHIVE` class (`$0.0012/GB`), deletes them 8 days later, and leaves Soft Delete at default `7d`.",
      question: "Why did your monthly GCS bill explode instead of dropping to ~$0?",
      options: [
        "Deleting `ARCHIVE` on Day 8 triggered the **365-day early deletion charge** (paying 357 remaining days!) AND Soft Delete keeps billing deleted objects for 7 extra days.",
        "Standard buckets always charge a 365-day minimum.",
        "GCS charges $0.50/GB to delete files via `gcloud storage rm`.",
        "Uniform Bucket-Level Access doubles storage prices."
      ],
      answer: 0,
      explain: "Archive enforces a 365-day minimum retention fee even if deleted early, and Soft Delete keeps deleted bytes billing until the retention window expires — use `STANDARD` + `--soft-delete-duration=0` for short-lived scratch data!"
    },
    {
      id: "ch-gcs-2",
      pillar: "Cloud Storage",
      playgroundId: "storage",
      difficulty: "Expert",
      title: "100M Tiny JSON Files + 50 GPU Training Nodes Starving on Reads",
      symptom: "Your team writes 100 million 1 KB JSON files into a flat Multi-Region `US` bucket with Autoclass, renames folders daily, and runs 50 GPU nodes in `us-central1` reading the dataset repeatedly.",
      question: "Why is performance slow and the bill massive, and how do you fix it?",
      options: [
        "Tiny files trigger huge Class A ops & Autoclass per-object fees, flat buckets copy+delete on rename, and remote Multi-Region reads bottleneck GPUs. Batch into Parquet/shards, create a **Regional `us-central1` bucket with HNS**, and enable **Anywhere Cache**.",
        "Move the 100M 1 KB files into `ARCHIVE` class and mount via `gsutil`.",
        "Enable WORM Bucket Lock and 365-day Soft Delete.",
        "Attach 50 Local SSDs and download via public Signed URLs over the internet."
      ],
      answer: 0,
      explain: "Batching tiny files cuts Class A ops & Autoclass object fees; HNS enables atomic O(1) folder renames; co-locating in `us-central1` + Anywhere Cache puts a local NVMe SSD read cache right beside the GPUs."
    },
    {
      id: "ch-gcs-3",
      pillar: "Cloud Storage",
      playgroundId: "storage",
      difficulty: "Noob",
      title: "Users Uploading 1 GB Videos Overwhelm Your API Pods",
      symptom: "Your GKE backend receives 1 GB user video uploads and forwards them to GCS, maxing out Pod memory and paying unnecessary server bandwidth.",
      question: "What GCS feature fixes this in minutes without making the bucket public?",
      options: [
        "Generate a short-lived **Signed URL** on your API so browsers `PUT` the 1 GB video directly to your private (UBLA + PAP) GCS bucket.",
        "Grant `allUsers` Storage Object Admin on the bucket.",
        "Mount GCS on the user's browser using `gcsfuse`.",
        "Route uploads through BigQuery `bq load` first."
      ],
      answer: 0,
      explain: "Signed URLs grant temporary cryptographic upload/download permission straight between the browser and GCS while keeping PAP + UBLA locked down."
    },

    // BigQuery (3)
    {
      id: "ch-bq-1",
      pillar: "BigQuery",
      playgroundId: "bigquery",
      difficulty: "Noob",
      title: "The $62.50 `LIMIT 5` Query & Broken Date Pruning",
      symptom: "An analyst runs `SELECT * FROM sales_10tb LIMIT 5` thinking it's cheap, and another writes `WHERE EXTRACT(YEAR FROM event_date) = 2026` on a partitioned table — both queries scan terabytes!",
      question: "Why did both queries burn On-Demand budget and how do you stop them?",
      options: [
        "`SELECT *` reads all columns regardless of `LIMIT` (use Table Preview or list exact columns), and wrapping `event_date` in `EXTRACT()` defeats partition pruning! Enforce `require_partition_filter=TRUE`, `--dry_run`, and `--maximum_bytes_billed`.",
        "Upgrade to BigQuery Standard Edition, which makes `SELECT *` free.",
        "BigQuery always scans 10 TB minimum per query.",
        "Change `PARTITION BY` to `LIMIT 5` inside `CREATE TABLE`."
      ],
      answer: 0,
      explain: "`LIMIT` never reduces bytes scanned, and functions around partition columns break pruning. Filter directly (`event_date >= '2026-01-01'`) and protect tables with `require_partition_filter = TRUE`."
    },
    {
      id: "ch-bq-2",
      pillar: "BigQuery",
      playgroundId: "bigquery",
      difficulty: "Expert",
      title: "Cutting Heavy Enterprise BI & 200 TB JSON Storage Bills by 60%+",
      symptom: "Your BI team scans 500 TiB/month on Looker over 100 TB of verbose JSON event logs (`$3,118/mo` On-Demand compute + `$2,000/mo` Logical storage).",
      question: "Which combination of BigQuery levers slashes BOTH compute and storage?",
      options: [
        "Switch compute to **BigQuery Enterprise Edition (Slots)** + **Materialized Views / BI Engine**, check `INFORMATION_SCHEMA.TABLE_STORAGE`, and switch the compressed dataset to **Physical Storage Billing** (`--storage_billing_model=PHYSICAL`).",
        "Stay on On-Demand, enable `Object Versioning`, and add 50 `ORDER BY` CTEs.",
        "Move the entire warehouse onto a single `e2-micro` VM.",
        "Run `TRUNCATE TABLE` and full reloads every hour under Physical storage."
      ],
      answer: 0,
      explain: "Above ~250–300 TiB/mo, Enterprise Editions (Slots) + Materialized Views beat On-Demand dramatically, and JSON tables compressing 4x–10x save 50–80% under Physical storage billing!"
    },
    {
      id: "ch-bq-3",
      pillar: "BigQuery",
      playgroundId: "bigquery",
      difficulty: "Noob",
      title: "Accidental `DELETE` Without `WHERE` + Zero-Copy GCS Lake Querying",
      symptom: "Someone wiped `analytics.orders` 2 hours ago without a `WHERE` clause, AND the data science team also wants to query 80 TB of Apache Iceberg files in Cloud Storage without copying them.",
      question: "Which two BigQuery features solve both immediately?",
      options: [
        "Recover `orders` instantly via **7-Day Time Travel (`FOR SYSTEM_TIME AS OF ...`)**, and query the GCS Iceberg files in place with **BigLake**.",
        "Wait 14 days for Fail-Safe, and `bq load` all 80 TB into a second unpartitioned copy.",
        "Enable `Autoclass` on BigQuery datasets.",
        "Use `COUNT(DISTINCT)` with `LIMIT 1`."
      ],
      answer: 0,
      explain: "BigQuery Time Travel recovers accidental deletes within 7 days in seconds, and BigLake queries Iceberg/Parquet in GCS directly with column/row security and zero ingestion copies."
    },

    // Vertex AI (3)
    {
      id: "ch-vertex-1",
      pillar: "Vertex AI",
      playgroundId: "vertex",
      difficulty: "Intermediate",
      title: "15K-Doc Startup RAG Burning $650/mo + Overnight Ticket Summarizer Too Expensive",
      symptom: "A small internal bot with 15,000 PDF chunks deployed 24/7 Vertex AI Vector Search index nodes ($600+/mo idle!), and an overnight batch of 300,000 support tickets hits online Gemini Pro synchronously with a repeated 50K-token rubric.",
      question: "How do you slash BOTH bills by 70–90%?",
      options: [
        "Move the 15K chunks to **BigQuery `VECTOR_SEARCH`** (or turnkey **Vertex AI Search**) to eliminate 24/7 node fees, and process the overnight tickets with **Gemini Flash + Context Caching + Batch Prediction (50% off)**.",
        "Upgrade Vector Search to 10 larger nodes and enable Google Search Grounding on every ticket.",
        "Deploy an `A4` 8× B200 GPU cluster 24/7.",
        "Switch from Vertex AI to static JSON Service Account keys."
      ],
      answer: 0,
      explain: "Dedicated Vector Search nodes bill 24/7 even at 0 QPS — use BigQuery `VECTOR_SEARCH` for small collections (<100K docs). Batch Prediction cuts overnight async token costs ~50% while Context Caching discounts the repeated 50K rubric!"
    },
    {
      id: "ch-vertex-2",
      pillar: "Vertex AI",
      playgroundId: "vertex",
      difficulty: "Expert",
      title: "Silent Model Accuracy Collapse in Production (Skew) + Preempted 18-Hour GPU Job",
      symptom: "Your fraud model had 96% offline AUC, but production accuracy crashed because the live Python API computed `user_7d_avg` slightly differently than BigQuery training SQL. Meanwhile, your 20-hour Spot GPU fine-tuning job lost all progress when preempted at hour 18.",
      question: "Which two Vertex AI MLOps patterns fix BOTH failures permanently?",
      options: [
        "Use **Vertex AI Feature Store** (single BigQuery definition served identically offline and <10ms online) and save **periodic GCS Checkpoints** every 15 minutes during Spot GPU/TPU training.",
        "Disable Model Monitoring and switch from Spot VMs to On-Demand `e2-micro`.",
        "Train without checkpoints and compute features twice manually.",
        "Use `Local SSD` for model checkpoints without syncing to GCS."
      ],
      answer: 0,
      explain: "Feature Store eliminates training-serving skew between offline SQL and online endpoints, while periodic GCS checkpointing lets Spot training jobs (60–70% cheaper) resume cleanly after preemption!"
    },
    {
      id: "ch-vertex-3",
      pillar: "Vertex AI",
      playgroundId: "vertex",
      difficulty: "Intermediate",
      title: "Weekend Workbench GPU Bleed & Fragile LLM JSON Parsing",
      symptom: "Data scientists left 4 GPU Workbench notebooks running Friday–Monday, and your production app crashes whenever Gemini wraps JSON answers in markdown prose.",
      question: "What two Vertex AI fixes eliminate both issues?",
      options: [
        "Enable **Workbench Auto-Idle Shutdown (60m)** and enforce strict Pydantic **`response_schema` (`application/json`)** via `google-genai`.",
        "Remove IAM permissions and retry prompts 5 times with regex.",
        "Store raw JSON keys inside prompts and enable Always-On Google Search Grounding.",
        "Convert JSON responses into GCS Archive objects."
      ],
      answer: 0,
      explain: "Workbench Auto-Idle Shutdown stops idle GPU billing automatically, and Vertex AI Controlled Generation (`response_schema`) guarantees schema-valid JSON on every call."
    }
  ]
};
