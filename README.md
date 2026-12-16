# Google Cloud Mastery Curriculum (Noob → Expert)

Welcome to your complete, structured guide to mastering **Google Cloud Platform (GCP)** — built to take you from zero cloud background ("noob") to production-grade Cloud Architect across **Compute Engine (`v4` / 4-series machines), Cloud Storage, BigQuery, Vertex AI**, serverless fundamentals, and multi-cloud cost optimization.

## Interactive Web Application (`app/`)
An interactive web app (**GCP Mastery Studio**) is included in [app/index.html](file:///Users/krunal/Downloads/cloud%20expert/app/index.html) with:
- Full curriculum reader (with **Noob → Expert** level filtering, dark/light theme, progress tracking & instant search)
- **v4 Machine & Service Finder** wizard + specs matrix
- **Multi-Cloud Cost Calculator** (GCP vs AWS vs Azure across Compute, Storage + Egress, Data Warehouse & Vertex AI)
- **CLI Command Builder** (`gcloud compute`, `gcloud storage`, `bq`)
- **Mastery Quiz & Flashcards**

Launch locally:
```bash
cd app && npm start
# Then open http://127.0.0.1:4173 (or open app/index.html directly in any browser)
```

---

## Learning Roadmap

### Track A: Complete Beginner → Expert (Recommended Order)
| # | Module | What You Will Master |
| :---: | :--- | :--- |
| **01** | [Cloud Foundations & "What Is Serverless?"](./01-foundations-and-serverless.md) | Layman cloud analogies, what "serverless" really means (and when it isn't cheaper), IaaS/PaaS/SaaS, Regions/Zones, IAM, Global VPC, and how cloud billing works. |
| **02** | [Compute Engine & v4 (4-Series) Machine Types](./02-compute-engine-and-v4-machines.md) | VMs from scratch, Google Titanium offload, Live Migration, **`N4`, `C4`, `C4A` (Axion ARM), `C4D`, `M4`, `X4`, `H4D`, `A4`**, **Cloud TPU v4/v5/Trillium/Ironwood** disambiguation, **Hyperdisk**, Spot VMs, CUDs vs SUDs, and `gcloud compute`. |
| **03** | [Google Cloud Storage (GCS) Deep Dive](./03-cloud-storage-deep-dive.md) | Object vs File vs Block storage, Standard/Nearline/Coldline/Archive/Autoclass, Dual/Multi-Regions & Turbo Replication, Hierarchical Namespace, Anywhere Cache, Soft Delete, Bucket Lock, UBLA, Signed URLs, and lifecycle rules. |
| **04** | [Google BigQuery Deep Dive](./04-bigquery-deep-dive.md) | OLTP vs OLAP, Dremel + Colossus + Jupiter + Capacitor serverless internals, Partitioning & Clustering, `STRUCT`/`ARRAY`, Materialized Views, On-Demand vs Editions (Slots), Logical vs Physical Storage, Time Travel, BigLake, BI Engine, BQML & BigFrames. |
| **05** | [Google Cloud Vertex AI Deep Dive](./05-vertex-ai-deep-dive.md) | GenAI & MLOps under one roof: Model Garden, Gemini APIs, Context Caching, Batch Prediction, Grounding, Agent Engine, Vector Search, Feature Store, Custom Training (GPUs vs TPUs), Pipelines, Endpoints & Python `google-genai` SDK. |
| **06** | [Cross-Cloud Comparison & Worked Cost Analysis](./06-cloud-and-cost-comparison.md) | **GCP vs AWS vs Azure** Rosetta Stone, feature/architecture comparisons, **4 worked TCO cost math scenarios** (Compute, Storage+Egress, Data Warehouse, GenAI), and the 7 hidden cloud cost traps. |
| **07** | [Google Cloud Master Cheatsheet](./07-master-cheatsheet.md) | One-page decision trees, v4 machine table, GCS & BigQuery quick cards, Vertex AI hardware guide, essential `gcloud` / `gcloud storage` / `bq` CLI commands, and Free Tier limits. |
| **08** | [Hands-On Labs & Architect Case Studies](./08-hands-on-labs-and-scenarios.md) | 4 safe, low/zero-cost CLI & Python labs (with full cleanup commands) + 5 real-world Staff Cloud Architect design scenarios. |

---

## How Each Deep-Dive Module Is Structured
Every core service guide (`02`–`05`) follows a 5-tier progression:
1. **Level 0 (Noob / Layman):** Real-world analogies and a 60-second mental model — zero prior jargon required.
2. **Level 1 (Under the Hood):** Internal architecture diagrams showing *why* the service behaves the way it does.
3. **Level 2 (Every Feature in Detail):** Exhaustive coverage of knobs, tiers, security controls, and ecosystem integrations.
4. **Level 3 (Expert Production Patterns):** Real CLI/SQL/Python code, performance tuning, and the hidden cost/operational traps that catch even senior engineers.
5. **Level 4 (Decision Matrix & Self-Check):** "When to use vs when NOT to use" + review questions with answers.

---

> [!TIP]
> **If you only have 15 minutes right now:** Read the Level 0 sections of `01`–`05`, then keep [07-master-cheatsheet.md](./07-master-cheatsheet.md) open while running the 4 labs in [08-hands-on-labs-and-scenarios.md](./08-hands-on-labs-and-scenarios.md).
