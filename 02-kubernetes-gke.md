# 02 — Kubernetes & Google Kubernetes Engine (GKE) (Noob to Expert)

> **Goal of this module:** Master **Kubernetes and GKE** from zero ("what is a container & Pod?") to Staff Cloud Architect — covering Control Plane vs Worker Nodes, Deployments/StatefulSets/DaemonSets/Jobs, Services + Gateway/Ingress + NEGs, Hyperdisk & `gcsfuse` storage, HPA/VPA/NAP autoscaling, **GKE Autopilot vs Standard**, Dataplane V2 (eBPF), Workload Identity Federation, and GPU/TPU AI workloads on GKE.

[← Previous: Compute Engine](./01-compute-engine.md) | [Back to Roadmap](./README.md) | [Next: Cloud Storage →](./03-cloud-storage.md)

---

## Table of Contents
1. [Level 0 (Noob): Why Containers & Kubernetes? (VM vs Container vs Pod)](#level-0-noob-why-containers--kubernetes)
2. [Level 1: Inside a GKE Cluster (Control Plane vs Worker Nodes)](#level-1-inside-a-gke-cluster)
3. [Level 2: Core Kubernetes Objects (Workloads, Configs, Probes)](#level-2-core-kubernetes-objects)
4. [Level 2: Networking & Traffic Flow (Services, Gateway API, Ingress, NEGs, Dataplane V2)](#level-2-networking--traffic-flow)
5. [Level 2: Storage & Persistence in GKE (PVCs, Hyperdisk, gcsfuse, Filestore)](#level-2-storage--persistence-in-gke)
6. [Level 2: Autoscaling Trilogy (HPA vs VPA vs Cluster Autoscaler / NAP)](#level-2-autoscaling-trilogy)
7. [Level 2: GKE Autopilot vs GKE Standard (+ Security & AI/GPU Clusters)](#level-2-gke-autopilot-vs-gke-standard)
8. [Level 3 (Expert): Cost Optimization, Release Channels & Troubleshooting](#level-3-expert-cost-optimization-release-channels--troubleshooting)
9. [Level 3 (Expert): Essential `gcloud container` & `kubectl` Commands + YAML](#level-3-expert-essential-gcloud-container--kubectl-commands--yaml)
10. [Level 4: Decision Matrix & Self-Check](#level-4-decision-matrix--self-check)

---

## Level 0 (Noob): Why Containers & Kubernetes?

![Sketch: Why Kubernetes? VM vs Container vs Pod](./app/sketches/02-k8s-vm-vs-container-vs-pod.svg)

### The 3-Step Evolution in Plain English
1. **Virtual Machine (Compute Engine):** Like renting a whole house. Every VM boots a full Guest Operating System (Linux/Windows), taking gigabytes of RAM and 30–90 seconds to boot.
2. **Container (Docker / OCI):** Like a sealed shipping container. It packages *only* your app + its exact dependencies (`Python 3.12 + FastAPI`), sharing the host machine's Linux kernel. Starts in **milliseconds**, uses megabytes, and runs identically on your laptop and in the cloud!
3. **Kubernetes (`K8s`) & Pods:** Running 1 container on 1 VM is easy. Running **500 containers across 20 VMs** — automatically restarting crashed containers, rolling out zero-downtime updates, routing internal DNS, and scaling up during traffic spikes — is **Kubernetes**!
   - **Pod (the "Pea Pod"):** The smallest unit in Kubernetes. Usually holds **1 main container** (occasionally 2 tightly coupled containers like an app + log/proxy sidecar) that share the exact same Pod IP address (`localhost`) and mounted volumes.
   - **GKE (Google Kubernetes Engine):** Google was the original creator of Kubernetes (inspired by Google's internal **Borg** system). GKE runs and manages Kubernetes natively on GCP with Google-managed Control Planes, Hyperdisk/GCS integration, and Autopilot mode!

---

## Level 1: Inside a GKE Cluster

![Sketch: Inside a GKE Cluster — Control Plane vs Worker Nodes](./app/sketches/02-k8s-control-plane-and-nodes.svg)

Think of GKE like a busy restaurant: **the Control Plane** manages all orders and schedules work (100% managed by Google — you NEVER SSH into it!), while **Worker Nodes** (Compute Engine VMs like `N4`, `C4A`, or `A4` GPU nodes) actually run your Pod containers.

### The Control Plane (Google-Managed Brains)
- **`kube-apiserver` (The Front Desk):** Every `kubectl apply`, CI deploy, and node heartbeat talks REST/TLS to the API Server.
- **`etcd` (The Ledger):** Distributed key-value database storing the entire cluster's **desired state** ("`api` deployment wants 4 replicas").
- **`kube-scheduler` (The Seating Host):** Watches newly created `Pending` Pods and picks the best Worker Node that has enough CPU, RAM, GPU, and satisfies affinity/zone rules.
- **Controller Manager + Cloud Controller Manager:** Runs continuous **reconciliation loops** (`Desired = 4 Pods, Actual = 3 -> Create 1!`) and provisions GCP Cloud Load Balancers and Hyperdisks automatically.

### The Worker Nodes (GCE VMs Doing the Work)
- **`kubelet`:** Node agent receiving Pod specs from the API Server and ensuring containers stay healthy.
- **`containerd`:** Container runtime that pulls OCI images (from Artifact Registry) and launches Linux containers.
- **Dataplane V2 (`Cilium` / `eBPF`):** GKE's modern kernel-level packet router and `NetworkPolicy` firewall engine — faster and more observable than legacy `kube-proxy`/`iptables`!
- **CSI Drivers:** Storage plugins attaching **Hyperdisk**, **Persistent Disk**, **Filestore**, or **Cloud Storage (`gcsfuse`)** directly into Pods.

---

## Level 2: Core Kubernetes Objects

### 1. The 5 Essential Workload Controllers
| Object | What It Does | Real GCP Example |
| :--- | :--- | :--- |
| **`Deployment`** | Manages stateless Pods via a `ReplicaSet`; supports rolling updates & instant rollbacks (`kubectl rollout undo`) | REST APIs, web backends, inference microservices |
| **`StatefulSet`** | Gives each Pod a sticky identity (`db-0`, `db-1`), ordered startup, and its own dedicated persistent Hyperdisk volume | Self-managed Postgres/Redis/Kafka/Qdrant clusters |
| **`DaemonSet`** | Runs **exactly 1 Pod on every Node** in the cluster (or every GPU node) | Log collectors, security agents, NVIDIA GPU device drivers |
| **`Job`** | Runs 1 or more Pods to completion (`exit 0`) and stops billing | DB schema migration, batch ETL, model evaluation |
| **`CronJob`** | Runs a `Job` on a cron schedule (`0 2 * * *`) | Nightly BigQuery export or GCS cleanup scripts |

### 2. ConfigMaps, Secrets & Health Probes
- **`ConfigMap`:** Injects non-sensitive settings (`LOG_LEVEL=info`, `REGION=us-central1`) as environment variables or mounted files.
- **`Secret`:** Stores sensitive strings/tokens (`base64`-encoded in API, encrypted at rest in `etcd` — better yet, use **Workload Identity Federation** so Pods need zero static GCP keys!).
- **The 3 Health Probes (Mandatory for Zero-Downtime Deploys!):**
  - **`startupProbe`:** Protects slow-booting apps (e.g., loading a 10 GB ML model) before liveness checks kick in.
  - **`readinessProbe`:** Controls **traffic**! If it fails, Kubernetes keeps the Pod alive but removes it from the `Service` load balancer until ready.
  - **`livenessProbe`:** Controls **restarts**! If the process deadlocks, `kubelet` kills and restarts the container automatically.

---

## Level 2: Networking & Traffic Flow

![Sketch: Kubernetes Networking — How Requests Reach Ephemeral Pods](./app/sketches/02-k8s-traffic-flow.svg)

Pods are mortal — when a Pod crashes or scales, it gets a brand-new IP address. Here is how traffic stays reliable:

1. **Namespaces & CoreDNS:** Organize resources logically (`prod`, `staging`). Every Service gets automatic internal DNS: `<service-name>.<namespace>.svc.cluster.local`.
2. **`Service` (Stable Virtual VIP & Load Balancer):** Selects healthy `Ready` Pods using label selectors (`app: checkout-api`):
   - **`ClusterIP` (Default):** Internal-only cluster IP (microservices calling each other).
   - **`NodePort`:** Opens a static port (`30000–32767`) on every VM node (rarely used directly in production).
   - **`LoadBalancer`:** Automatically spins up a GCP L4 Network Load Balancer (add annotation for Internal Load Balancer when keeping traffic private inside your VPC!).
3. **Gateway API (Modern Standard) & `Ingress` (L7 HTTP/HTTPS):**
   - Exposes multiple `Service`s behind one GCP Global/Regional HTTP(S) Load Balancer (`/api` → `api-svc`, `/chat` → `vertex-proxy-svc`), handling managed TLS certs and **Cloud Armor WAF**!
   - **GKE Superpower — Container-Native Load Balancing (`NEG`s):** Instead of bouncing packets to a random Node and then across nodes via `kube-proxy`, GCP's Load Balancer sends packets **directly to each Pod's VPC IP** via Network Endpoint Groups (`NEG`s), cutting latency and preserving client source IPs.
4. **VPC-Native Clusters & Dataplane V2:**
   - Modern GKE allocates **Alias IP ranges** directly from your GCP VPC subnet to Pods and Services, making Pods first-class routable citizens inside your Global VPC.
   - **Network Policies** (enforced by eBPF Dataplane V2) act like an internal zero-trust firewall: *"Only `frontend` Pods may talk to `checkout-api` on port 8080."*

---

## Level 2: Storage & Persistence in GKE

Containers are stateless by default — when a Pod dies, files written inside its container layer vanish! Use the right volume type:
- **`emptyDir`:** Ephemeral scratch folder tied to a Pod's lifetime (dies when the Pod is deleted).
- **`PersistentVolumeClaim` (`PVC`) → Hyperdisk / Persistent Disk:** Requests durable block storage dynamically via a `StorageClass` (use `hyperdisk-balanced` on `N4`/`C4`/`C4A` nodes, or `premium-rwo` / `standard-rwo`). Best for `ReadWriteOnce` stateful databases (`StatefulSet`).
- **`ReadWriteMany` Shared Files (`Filestore` CSI):** Mounts a shared POSIX NFS filesystem across 100 Pods simultaneously.
- **Cloud Storage FUSE CSI Driver (`gcsfuse`):** Mounts a **GCS bucket** directly as `/data` inside GKE Pods **without managing disks or copying TB of training weights!** Pair with **Anywhere Cache** on GCS for ultra-fast AI model serving (`vLLM`, `TGI`, PyTorch).

---

## Level 2: Autoscaling Trilogy

![Sketch: The Kubernetes Autoscaling Trio — HPA vs VPA vs Cluster Autoscaler](./app/sketches/02-k8s-autoscaling-trilogy.svg)

| Autoscaler | Direction | What It Scales | When to Use |
| :--- | :--- | :--- | :--- |
| **HPA** (*Horizontal Pod Autoscaler*) | **Out / In** (More Pods) | Replicas (`2 → 50` Pods) based on CPU, RAM, or custom Prometheus/RPS metrics | Stateless web APIs, workers, LLM serving proxies |
| **VPA** (*Vertical Pod Autoscaler*) | **Up / Down** (Bigger Pods) | CPU/RAM `requests` & `limits` based on real usage history | Stateful singletons, or running in `Off` mode to spot oversized Pods! |
| **Cluster Autoscaler / NAP** (*Node Auto-Provisioning*) | **Add / Remove VMs** | GCE Worker Nodes (`N4`, `C4A`, GPU) when HPA creates `Pending` Pods that can't fit | Automatic in **Autopilot**; enabled per Node Pool (or NAP) in **Standard** |

> [!WARNING]
> **Critical Pitfall (`requests` vs `limits` & HPA/VPA Clash):**
> - The Kubernetes Scheduler places Pods based strictly on **`requests`**, NOT `limits`! If you set `requests: cpu=2`, you pay for/reserve 2 cores even if the Pod uses 0.05 cores.
> - **OOMKilled (`Exit Code 137`):** Exceeding your **memory `limit`** kills the container immediately! Exceeding CPU `limit` merely throttles CPU speed.
> - Never enable HPA and VPA both auto-scaling **CPU** on the same `Deployment` — they will fight each other! Keep VPA in `updateMode: "Off"` for rightsizing recommendations while HPA scales replicas.

---

## Level 2: GKE Autopilot vs GKE Standard

![Sketch: GKE Autopilot vs GKE Standard (Plus GPU/TPU AI Workloads)](./app/sketches/02-k8s-autopilot-vs-standard.svg)

| Dimension | **GKE Autopilot** *(Recommended Default)* | **GKE Standard** *(Full Infrastructure Control)* |
| :--- | :--- | :--- |
| **How You Pay** | **Per Pod `requests` (vCPU + GiB RAM + Ephemeral Storage)** — unallocated node slack costs **\$0**! | **Per GCE VM Node-hour** (even if your cluster is only 30% utilized!) |
| **Node Management** | **100% Google-managed** — nodes auto-provision, bin-pack, CIS-harden, Shield, and auto-upgrade | **You manage Node Pools** (`n4`, `c4a`, `a4` GPUs), taints, upgrades, and bin-packing |
| **Security Posture** | Hardened by default (blocks privileged host root escape, enforces Workload Identity & Shielded nodes) | Flexible — allows privileged DaemonSets, custom kernel sysctls, and specialized drivers |
| **AI / GPUs / TPUs** | Supports Spot Pods + GPU Pods (`L4`, `A100`, `H100`) & TPU Pods serverless-style | Full control over **`A4` (Blackwell B200)**, **Cloud TPU v5e/v6e slices**, Ray, and custom GPU time-slicing |
| **Best For** | 90% of production APIs, microservices, batch jobs, and teams without dedicated K8s SREs | Giant custom AI/LLM training clusters, specialized networking/storage DaemonSets, strict cost bin-packing |

### 3 Production Features Every GKE Expert Enables
1. **Workload Identity Federation for GKE (Mandatory!):**
   - Never export a GCP Service Account JSON key into a Kubernetes `Secret`!
   - Annotate your Kubernetes `ServiceAccount` (`iam.gke.io/gcp-service-account=...`) and bind it via IAM (`roles/iam.workloadIdentityUser`) so Pods read **Cloud Storage**, **BigQuery**, and **Vertex AI** using short-lived OIDC tokens automatically.
2. **Private Clusters + Authorized Networks:**
   - Give worker nodes **internal VPC IPs only** (`--enable-private-nodes`) and route outbound traffic through **Cloud NAT**.
3. **Spot Pods (`cloud.google.com/gke-spot: "true"`) & Spot Node Pools:**
   - Cut compute bills **60–91%** for fault-tolerant workers, CI runners, and stateless burst replicas with graceful `SIGTERM` handling (30s preemption notice).

---

## Level 3 (Expert): Cost Optimization, Release Channels & Troubleshooting

### GKE Billing & Discount Mechanics
- **Cluster Management Fee:** **\$0.10/hour** (~\$73/mo) per cluster, **EXCEPT GKE gives 1 Autopilot OR 1 Zonal cluster FREE** per billing account (~\$73/mo free credit every month!).
- **Compute Flexible CUDs Cover GKE!** Your 1-year (~28%) and 3-year (~46%) Compute Flexible CUD commitments automatically apply to **both** GKE Standard VM nodes (`N4`, `C4A`, `C4`) **and** GKE Autopilot Pod compute!
- **Top 4 GKE Cost Traps:**
  1. **Over-provisioned `requests`:** Setting `cpu: 2000m, memory: 8Gi` when Pods only use `150m / 512Mi` wastes 85% of your bill on both Autopilot and Standard! Check **GKE Cost Optimization / VPA recommendations**.
  2. **Leaving Empty Standard Node Pools Running:** In Standard mode, `min-nodes: 3` on expensive `n4-standard-8` or GPU pools bills 24/7 even with 0 Pods.
  3. **Cross-Zone Pod Traffic:** Spreading chatty microservices + self-hosted Redis across 3 zones triggers **~\$0.01/GB** cross-zone egress! Use **Topology Aware Routing** so Pods prefer talking to endpoints in the *same zone* first.
  4. **One LoadBalancer Service per Microservice:** Creating 20 `type: LoadBalancer` Services spawns 20 external GCP LBs and 20 static IPs! Share **1 Gateway / Ingress** across all routes instead.

### Release Channels (Keep K8s Safe Automatically)
Always enroll GKE clusters in a **Release Channel** instead of pinning static versions:
- **`Rapid`:** Newest K8s features (dev/testing).
- **`Regular` (Default):** Production-tested balance of features & stability.
- **`Stable`:** Extra-conservative soak time for mission-critical enterprise clusters.

### 5-Second Pod Failure Triage Cheatsheet
- **`Pending`:** Cluster lacks CPU/RAM/GPU or PVC can't bind → run `kubectl describe pod <name>` and check `Events`.
- **`ImagePullBackOff`:** Typo in image tag or node lacks Artifact Registry IAM permission (`roles/artifactregistry.reader`).
- **`CrashLoopBackOff`:** App starts and exits non-zero → run `kubectl logs <name> --previous`.
- **`OOMKilled` (`Exit 137`):** Container exceeded its memory `limit` → raise `resources.limits.memory` or fix memory leak.

---

## Level 3 (Expert): Essential `gcloud container` & `kubectl` Commands + YAML

```bash
# 1. Create a GKE Autopilot cluster (private nodes, Regular release channel)
gcloud container clusters create-auto prod-autopilot \
  --region=us-central1 \
  --release-channel=regular \
  --enable-private-nodes

# 2. Or create a GKE Standard cluster with C4A (ARM64) Spot node pool + Workload Identity
gcloud container clusters create prod-standard \
  --region=us-central1 \
  --release-channel=regular \
  --enable-dataplane-v2 \
  --workload-pool=MY_PROJECT_ID.svc.id.goog \
  --machine-type=n4-standard-4 \
  --num-nodes=1 --enable-autoscaling --min-nodes=1 --max-nodes=5

gcloud container node-pools create arm-spot-pool \
  --cluster=prod-standard --region=us-central1 \
  --machine-type=c4a-standard-4 --spot \
  --enable-autoscaling --min-nodes=0 --max-nodes=10

# 3. Fetch kubeconfig credentials & inspect cluster
gcloud container clusters get-credentials prod-autopilot --region=us-central1
kubectl get nodes -o wide
kubectl get pods -A
kubectl top pods -n default

# 4. Safe rollout & instant rollback
kubectl rollout status deployment/api-server
kubectl rollout undo deployment/api-server
```

```yaml
# Production Deployment + ClusterIP Service + HPA (Autopilot & Standard ready)
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-server
spec:
  replicas: 2
  selector:
    matchLabels:
      app: api-server
  template:
    metadata:
      labels:
        app: api-server
    spec:
      serviceAccountName: api-ksa # Bound via Workload Identity to GCP IAM!
      containers:
        - name: api
          image: us-central1-docker.pkg.dev/my-project/apps/api:v1.4.2
          ports:
            - containerPort: 8080
          resources:
            requests:
              cpu: "250m"
              memory: "512Mi"
            limits:
              cpu: "1000m"
              memory: "1Gi"
          readinessProbe:
            httpGet:
              path: /healthz
              port: 8080
            initialDelaySeconds: 5
            periodSeconds: 10
---
apiVersion: v1
kind: Service
metadata:
  name: api-service
spec:
  type: ClusterIP
  selector:
    app: api-server
  ports:
    - port: 80
      targetPort: 8080
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api-server
  minReplicas: 2
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

---

## Level 4: Decision Matrix & Self-Check

| Need | Pick This Path | Why |
| :--- | :--- | :--- |
| Full VM OS control, SAP HANA (`M4`/`X4`), legacy non-container apps | **Compute Engine (`N4`/`C4`/`X4`)** | No containerization overhead; direct Hyperdisk & OS control |
| Microservices, APIs, workers with zero node management | **GKE Autopilot** | Pay only per Pod request; Google secures & scales all nodes |
| Massive custom AI (`A4` B200 / TPU slices), custom sysctls, DaemonSets | **GKE Standard** | Full control over node pools, GPUs/TPUs, taints & bin-packing |
| High-throughput AI model weights inside GKE Pods | **GKE + `gcsfuse` CSI + GCS Anywhere Cache** | Streams models from Cloud Storage at NVMe SSD speeds |

### Quick Self-Check
1. **Your Pods are stuck in `Pending` after an HPA scale-up event. What happened?**
   - *Answer:* The cluster ran out of unallocated CPU/RAM/GPU on existing Worker Nodes (`kubectl describe pod` shows `Insufficient cpu/memory`). Cluster Autoscaler / Autopilot must provision new GCE nodes (or check node pool `max-nodes` / quotas).
2. **How does GKE Autopilot billing differ from GKE Standard?**
   - *Answer:* Autopilot bills **per Pod CPU/RAM/ephemeral-storage requests** (so idle node headroom costs \$0). Standard bills **per GCE VM node-hour** for every running node regardless of how empty it is.
3. **Why should a Pod use Workload Identity Federation instead of mounting a GCP JSON key `Secret`?**
   - *Answer:* Static JSON keys never expire if leaked. Workload Identity binds the Kubernetes `ServiceAccount` directly to a GCP IAM `ServiceAccount`, issuing short-lived auto-rotated OIDC tokens.

[← Previous: Compute Engine](./01-compute-engine.md) | [Back to Roadmap](./README.md) | [Next: Cloud Storage →](./03-cloud-storage.md)
