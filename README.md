# Google Cloud 5-Pillar Mastery Curriculum (Taught With Visual Sketches)

Welcome to your complete, visual **Noob → Staff Cloud Architect** guide focused exclusively on the **5 Core Pillars of Google Cloud Platform**:

1. **Compute Engine (`GCE`)** — Virtual machines, `v4` (4-series) & `TPU v4`, Titanium, Hyperdisk, MIGs, IAP & CUDs
2. **Kubernetes (`GKE`)** — Containers, Pods, Control Plane vs Nodes, Services, Gateway/Ingress, HPA/VPA/NAP, Autopilot vs Standard & GPU AI clusters
3. **Cloud Storage (`GCS`)** — Object vs File vs Block, Classes & Autoclass, HNS, Dual/Multi-Regions, Anywhere Cache, UBLA & Signed URLs
4. **BigQuery** — OLTP vs OLAP, Colossus + Capacitor + Dremel, Partitioning & Clustering, Editions vs On-Demand, Physical Storage, Time Travel & BigLake
5. **Vertex AI** — GenAI (`Gemini`, Context Caching, Batch, Grounding, Agents), RAG & Vector Search, Feature Store, Spot GPU/TPU Training & MLOps

Every module pairs **plain-English analogies**, **22 custom whiteboard-style visual sketches**, **production CLI/SQL/YAML/Python code**, and **cost-trap warnings**.

---

## Interactive Web Application (`GCP Mastery Studio`)

Open the interactive web platform in [app/index.html](./app/index.html) featuring:
- **Visual Sketchbook:** Browse all **22 whiteboard-style SVG sketches** with zoom & 30-second breakdowns
- **Curriculum Reader:** Noob → Expert level filtering, sticky table of contents, click-to-zoom sketches & progress tracking
- **Compute & GKE Advisor:** Pick the exact `v4` machine (`N4`, `C4`, `C4A`, `C4D`, `M4`, `X4`, `H4D`, `A4`), Hyperdisk, or **GKE Autopilot vs Standard** mode
- **5-Pillar Multi-Cloud Cost Calculator:** Compare GCP vs AWS vs Azure across **Compute VMs**, **Kubernetes (GKE vs EKS vs AKS)**, **Cloud Storage + Egress**, **BigQuery vs Redshift vs Snowflake**, and **Vertex AI GenAI**
- **CLI & YAML Builder:** Copy-ready commands and manifests for `gcloud compute`, `gcloud container` + `kubectl`, `gcloud storage`, `bq`, and Vertex AI Python
- **30-Question Mastery Quiz & Flashcards:** Filterable by pillar and difficulty

Launch locally:
```bash
npm start
# Or from app/: cd app && npm start
# Then open http://127.0.0.1:4173
```

---

## 5-Pillar Learning Roadmap

| # | Module | Sketches | What You Will Master |
| :---: | :--- | :---: | :--- |
| **01** | [Compute Engine & v4 Machines](./01-compute-engine.md) | 4 Sketches | Cloud/IAM/VPC essentials, KVM + Titanium + Live Migration, `N4`/`C4`/`C4A`/`C4D`/`M4`/`X4`/`H4D`/`A4`, `TPU v4` disambiguation, Hyperdisk vs PD vs Local SSD, Regional MIGs, IAP & CUDs/Spot. |
| **02** | [Kubernetes & Google Kubernetes Engine (GKE)](./02-kubernetes-gke.md) | 5 Sketches | VM vs Container vs Pod, Control Plane vs Worker Nodes, Deployments/StatefulSets/Jobs, Services + Gateway/Ingress + NEGs, PVC/Hyperdisk/gcsfuse, HPA/VPA/NAP, **Autopilot vs Standard**, Workload Identity & AI/GPU clusters. |
| **03** | [Google Cloud Storage (GCS)](./03-cloud-storage.md) | 4 Sketches | Block vs File vs Object, Standard/Nearline/Coldline/Archive & Early Deletion Trap, Autoclass, Region vs Dual-Region Turbo vs Multi-Region, HNS, Anywhere Cache, `gcsfuse`, UBLA, Soft Delete, WORM & Signed URLs. |
| **04** | [Google BigQuery](./04-bigquery.md) | 4 Sketches | OLTP vs OLAP, Capacitor columnar format, Dremel + Colossus + Borg + Jupiter, Partitioning & Clustering, `STRUCT`/`ARRAY`, Materialized Views, On-Demand vs Editions Slots, Logical vs Physical Storage, Time Travel, BigLake & BQML. |
| **05** | [Google Cloud Vertex AI](./05-vertex-ai.md) | 4 Sketches | Unified AI Factory, Model Garden, Gemini Structured Output, Context Caching & Batch API, Grounding & Vertex AI Search, Vector Search cost rule, Agent Engine, Feature Store, Spot GPU/TPU Training, Pipelines & `google-genai`. |
| **06** | [5-Pillar Architecture & Cost Comparison](./06-architecture-and-cost-comparison.md) | 1 Master Sketch | How all 5 pillars connect end-to-end, GCP vs AWS vs Azure across the 5 pillars (including **GKE vs EKS vs AKS**), 5 worked TCO math scenarios, and the 7 hidden cloud cost traps. |
| **07** | [5-Pillar Master Cheatsheet](./07-master-cheatsheet.md) | Quick Ref | One-page decision trees, v4 machine + GKE + GCS + BigQuery + Vertex AI quick cards, and `gcloud` / `kubectl` / `bq` CLI cheatsheet. |
| **08** | [Hands-On Labs & Architect Case Studies](./08-hands-on-labs-and-scenarios.md) | 5 Labs | 5 safe low/zero-cost labs (1 per pillar, with cleanup scripts) + 5 interactive Staff Cloud Architect design challenges. |
| **09** | [Unified AI Stack & Multi-Model Positioning](./09-unified-ai-stack.md) | Track 1 | AI Hypercomputer, Model Garden (Gemini, Claude, OpenAI, open weights), partner enablement & objective Vertex AI vs Bedrock vs Azure OpenAI comparison. |
| **10** | [Gemini Enterprise & Agent Platform](./10-gemini-enterprise-agents.md) | Track 2 | Gemini Enterprise ACL-aware connectors, Agent Runtime, ADK, A2A, MCP, Agent Gateway, Workspace Studio, Enterprise/SMB AWT use cases & demo playbook. |
| **11** | [GCP Pricing Calculator, Capacity & Cost Estimation](./11-pricing-capacity-commercials.md) | Track 3 | Pricing Calculator, Cost Estimator Agent (Preview), public Pricing 101 math (Compute, Storage, Egress, BigQuery), CUDs vs Reservations & FinOps checklist. |

> [!TIP]
> **Public-Safe Resource Hub:** Open the **Resource Hub** tab inside the web studio to browse **17 curated public Google Cloud & Workspace documentation cards** across Unified AI Stack, Gemini Enterprise & Agents, and Pricing/Capacity — internal/corp links are intentionally omitted from this public repository.

---

## How Each Deep-Dive Module Is Structured

Every pillar guide (`01`–`05`) follows a 5-tier progression reinforced with sketches:
1. **Level 0 (Noob / Visual Analogy):** Whiteboard sketch + everyday mental model — zero jargon required.
2. **Level 1 (Under the Hood):** Architecture sketch showing *how* Google runs the service internally.
3. **Level 2 (Every Feature in Detail):** Exhaustive coverage of knobs, tiers, networking, security, and traps.
4. **Level 3 (Expert Production Patterns):** Cost math, CLI/SQL/YAML/Python patterns, and production pitfalls.
5. **Level 4 (Decision Matrix & Self-Check):** Clear trade-off table + self-check questions with answers.

> [!TIP]
> **Quick 20-Minute Start:** Skim the visual sketches in `01`–`05` and the master blueprint in [06-architecture-and-cost-comparison.md](./06-architecture-and-cost-comparison.md), then keep [07-master-cheatsheet.md](./07-master-cheatsheet.md) open while running the 5 labs in [08-hands-on-labs-and-scenarios.md](./08-hands-on-labs-and-scenarios.md).
