# 05 — Google Cloud Vertex AI Deep Dive (Noob to Expert)

> **Goal of this module:** Demystify Machine Learning & Generative AI on Google Cloud and master every component of **Vertex AI** — from calling Gemini in 5 lines of Python to Context Caching, Batch Prediction, RAG with Vector Search, Agent Engine, Feature Store, Spot GPU/TPU Custom Training, Pipelines, Model Registry, Endpoints, and `google-genai` SDK.

[← Previous: BigQuery](./04-bigquery.md) | [Back to Roadmap](./README.md) | [Next: 5-Pillar Architecture & Cost Comparison →](./06-architecture-and-cost-comparison.md)

---

## Table of Contents
1. [Level 0 (Noob): What Is Vertex AI? (The Two-Wing AI Factory)](#level-0-noob-what-is-vertex-ai)
2. [Level 1: The Two Sides of Vertex AI (GenAI APIs vs Custom MLOps)](#level-1-the-two-sides-of-vertex-ai)
3. [Level 2: Generative AI & Agentic Stack (Model Garden, Gemini, Caching, Batch, Grounding, Agents)](#level-2-generative-ai--agentic-stack)
4. [Level 2: RAG, Embeddings & Vector Search (Plus Small vs Large Cost Rule)](#level-2-rag-embeddings--vector-search)
5. [Level 2: Custom MLOps Stack (Workbench, Feature Store, Spot Training, Pipelines, Endpoints)](#level-2-custom-mlops-stack)
6. [Level 3 (Expert): Hardware Choice (GPUs vs TPUs), Enterprise Security & Cost Traps](#level-3-expert-hardware-choice-enterprise-security--cost-traps)
7. [Level 3 (Expert): Python SDK Snippets (`google-genai`)](#level-3-expert-python-sdk-snippets-google-genai)
8. [Level 4: Decision Matrix & Self-Check](#level-4-decision-matrix--self-check)

---

## Level 0 (Noob): What Is Vertex AI?

Before Vertex AI, building production AI meant duct-taping 10 disconnected tools: a Jupyter VM, storage buckets, GPU training scripts, model versioning, prediction servers, and drift alerts.

**Vertex AI** is Google Cloud's **unified AI factory under one roof** — connected natively to **Cloud Storage** (files/checkpoints), **BigQuery** (tabular data/embeddings), and **Compute Engine / GKE** (application & serving runtimes).

### 5 Beginner Terms in 60 Seconds
- **Training:** Teaching a model patterns from historical data (heavy GPU/TPU compute).
- **Inference / Prediction:** Asking the trained model for an answer in real time (must be fast and cheap per call).
- **Fine-Tuning:** Adapting a foundation model (like Gemini Flash or Llama) to your domain format or style.
- **Embeddings:** Converting text, images, or PDFs into numeric vectors (lists of numbers) so software searches by **meaning similarity**, not just exact keywords.
- **RAG (Retrieval-Augmented Generation):** Searching *your* private database first, injecting the top matching facts into the prompt, and asking Gemini to answer using those facts with citations!

---

## Level 1: The Two Sides of Vertex AI

![Sketch: Vertex AI — The Unified Two-Wing AI Factory](./app/sketches/05-vertex-ai-factory.svg)

1. **Wing 1 — GenAI & Agentic Stack (Serverless APIs):** Call **Gemini**, **Imagen**, **Veo**, or **Claude MaaS** via API — zero GPUs to manage, \$0 when idle!
2. **Wing 2 — Custom MLOps Stack (Dedicated Training & Serving):** Build, train, tune, and serve custom PyTorch/JAX/XGBoost/Llama models on NVIDIA GPUs (`L4`, `A100`, `H100`, `B200`) or **Cloud TPUs**.

---

## Level 2: Generative AI & Agentic Stack

### 1. Model Garden (200+ Models in One Marketplace)
- **First-Party Google Models:** **Gemini** (multimodal text/code/image/video/audio), **Gemma** (open weights), **Imagen** (image generation), **Veo** (video generation), **Chirp** (speech), **Embeddings**.
- **Partner Models (Serverless MaaS):** **Anthropic Claude**, Mistral, AI21 — unified GCP billing with **zero prompt training**.
- **Open-Weights Models (Self-Hosted):** **Meta Llama**, DeepSeek, Qwen, Whisper — one-click deploy onto your own GPUs/TPUs inside your VPC (or onto GKE!).

### 2. Slashing Token Costs 50–80%
![Sketch: Slashing GenAI Costs 50-80% — Context Caching, Batch API & Model Routing](./app/sketches/05-vertex-caching-and-batch.svg)

- **Structured JSON Outputs (`response_schema`):** Enforce strict Pydantic/OpenAPI schemas so Gemini never breaks downstream parsers.
- **Context Caching:** Cache a large static prefix (100K-token codebase, legal manual, or video) once so every follow-up request pays a fraction of normal input token costs with faster time-to-first-token!
- **Batch Prediction (~50% Off):** Submit JSONL files in **GCS** or tables in **BigQuery** for async processing (e.g., overnight summarization of 500,000 tickets) at roughly **half price**.
- **Model Routing & Provisioned Throughput (PT):** Route 85% of fast tasks to **Gemini Flash**, escalate hard reasoning to **Gemini Pro**, and reserve **Provisioned Throughput** when you need guaranteed tokens-per-second without `429` limits.

### 3. Grounding, Vertex AI Search & Agent Engine
- **Grounding with Google Search:** Verifies claims against live Google Search with clickable citations *(adds per-1,000-call fees — attach as a selective tool rather than running on every casual message!)*.
- **Vertex AI Search (Turnkey Enterprise RAG):** Point at **GCS**, **BigQuery**, Confluence, or websites; Google automatically handles chunking, embeddings, hybrid search, and user ACL enforcement.
- **Vertex AI Agent Engine:** Managed runtime for multi-step AI agents (ADK, LangGraph, CrewAI, LlamaIndex) with tool execution, **Sessions & Memory Bank**, and OpenTelemetry tracing.
- **Rapid Evaluation & Model Armor:** Automated LLM-as-a-judge scoring + prompt-injection / PII guardrails.

---

## Level 2: RAG, Embeddings & Vector Search

![Sketch: How Enterprise RAG & Vector Search Work (Plus Small vs Large Cost Rule)](./app/sketches/05-vertex-rag-and-vector-search.svg)

When building custom semantic search over documents or products:
1. Embed chunks via `text-embedding-005` (or multimodal embeddings).
2. Store & index vectors for fast nearest-neighbor retrieval (**ScaNN** algorithm + **Hybrid Search** combining semantic similarity with sparse keyword/BM25 filters).
3. Pass Top-K retrieved snippets into Gemini to produce grounded, cited responses.

> [!WARNING]
> **Critical Vector Search Cost Trap:** Deployed **Vertex AI Vector Search Index Endpoints** bill **24/7 per serving node-hour** even at 0 QPS! For prototypes or small/medium collections (**< 100K–1M rows**), run **`VECTOR_SEARCH` directly inside BigQuery** (or turnkey **Vertex AI Search**) first — reserve Vector Search nodes for millions/billions of vectors requiring sub-20ms high-QPS lookups!

---

## Level 2: Custom MLOps Stack

![Sketch: Custom MLOps Sketch — Stopping Training-Serving Skew & GPU Cost Traps](./app/sketches/05-vertex-mlops-skew-and-spot.svg)

1. **Workbench & Colab Enterprise:** Managed JupyterLab notebooks inside your VPC with **Auto-Idle Shutdown** (always set 60 min so idle GPUs don't burn money all weekend!).
2. **Vertex AI Feature Store (Zero Training-Serving Skew):** Compute features once in **BigQuery**, then serve the exact same feature definitions to offline training jobs and `<10ms` online prediction endpoints!
3. **Custom Training + Spot VMs & Vizier Tuning:** Package PyTorch/JAX/XGBoost containers, run distributed training on GPUs (`L4`, `A100`, `H100`, `A4` `B200`) or **Cloud TPUs** (`v5e`, `v5p`, `v6e` Trillium, `7x` Ironwood) using **Spot VMs (60–70% off)** with **GCS Checkpointing** (and **Anywhere Cache** + **HNS** on your GCS training bucket!).
4. **Vertex AI Pipelines (Managed Kubeflow):** Reproducible DAGs (`Ingest → Validate → Train → Eval → Conditional Deploy`) with full **ML Metadata** lineage.
5. **Model Registry, Endpoints & Drift Monitoring:** Versioned model catalog, autoscaling REST/gRPC **Prediction Endpoints** with **canary traffic splits** (95% `v1` / 5% `v2`), and automated alerts on feature drift/skew.

---

## Level 3 (Expert): Hardware Choice, Enterprise Security & Cost Traps

### Choosing the Right AI Hardware
| Workload | Best Choice | Why |
| :--- | :--- | :--- |
| Standard LLM chat, extraction, vision, coding | **Serverless Gemini API** (Flash / Pro) | \$0 idle cost, Context Caching, Batch 50% off |
| Open-weights serving (Llama/Gemma 7B–70B) | **NVIDIA L4** (budget) or **H100 / TPU v5e / v6e** (scale) | `L4` (24 GB VRAM) wins small/mid TCO; TPUs win high-QPS token cost |
| Frontier LLM pre-training & massive fine-tuning | **TPU v5p / Trillium / Ironwood** or **`A4` (`B200`)** | Massive HBM + optical/NVLink interconnects |
| Tabular ML (churn, fraud, demand forecasting) | **BigQuery ML (`BQML`)** or CPU (`N4`/`C4A`) | Zero GPU needed; XGBoost/LightGBM train directly in SQL/CPU! |

### Enterprise Security Guarantees
- **Zero Data Training:** Prompts and fine-tuning datasets in Vertex AI are **never** used to train Google's public models.
- **VPC Service Controls (`VPC-SC`):** Wraps **Vertex AI + Cloud Storage + BigQuery** inside an exfiltration-proof security perimeter.
- **CMEK & Data Residency:** Encrypt indexes/models with Cloud KMS and pin processing to a chosen region (`us-central1`, `europe-west1`).

### Top 4 Vertex AI Cost Traps
1. Leaving custom Prediction Endpoints or Vector Search index nodes deployed 24/7 at 0 traffic.
2. Leaving Workbench GPU VMs running overnight/weekends (enable Idle Shutdown!).
3. Sending huge repeated system prompts to Gemini Pro without **Context Caching** or **Flash routing**.
4. Firing Google Search Grounding unconditionally on every message instead of tool-triggered grounding.

---

## Level 3 (Expert): Python SDK Snippets (`google-genai`)

```python
import os
from google import genai
from google.genai import types
from pydantic import BaseModel

# Uses Application Default Credentials (ADC) — zero API keys in code!
# Run locally once: gcloud auth application-default login
client = genai.Client(
    vertexai=True,
    project=os.environ["GOOGLE_CLOUD_PROJECT"],
    location="us-central1",
)

# 1. Strict JSON Structured Output via Pydantic
class PillarPick(BaseModel):
    pillar: str
    tier: str
    reason: str

res = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="We store 50 TB of logs queried twice a month. Which GCS storage class?",
    config=types.GenerateContentConfig(
        response_mime_type="application/json",
        response_schema=PillarPick,
        temperature=0.1,
    ),
)
print(res.text)

# 2. Generate Embeddings for RAG (BigQuery VECTOR_SEARCH / Vector Search)
embed = client.models.embed_content(
    model="text-embedding-005",
    contents=["How does BigQuery partitioning reduce query costs?"],
)
print("Vector dimensions:", len(embed.embeddings[0].values))
```

---

## Level 4: Decision Matrix & Self-Check

| Need | Best Vertex AI Path |
| :--- | :--- |
| Call top LLM with zero GPU management | **Vertex AI Gemini / Partner MaaS API** |
| Turnkey Q&A over company PDFs & BigQuery | **Vertex AI Search / Grounding** |
| Custom billion-vector low-latency retrieval | **Vertex AI Vector Search** (`BigQuery VECTOR_SEARCH` if <100K docs) |
| Multi-step agent with tools & long-term memory | **Vertex AI Agent Engine** |
| Custom PyTorch/JAX training + CI/CD MLOps | **Custom Training (Spot + GCS) + Pipelines + Registry + Endpoints** |

### Quick Self-Check
1. **A startup has 15,000 PDF chunks for an internal RAG app with low traffic. Why should they avoid dedicated Vertex AI Vector Search index nodes at first?**
   - *Answer:* Dedicated Vector Search nodes bill **24/7 per node-hour** even at 0 queries. **BigQuery `VECTOR_SEARCH`** or **Vertex AI Search** avoids idle hourly node bills at small scale.
2. **How do you cut costs ~50% when summarizing 200,000 archived customer tickets overnight with Gemini?**
   - *Answer:* Use **Vertex AI Batch Prediction** (plus **Context Caching** if sharing a large repeated prompt rubric).
3. **What problem does Vertex AI Feature Store eliminate?**
   - *Answer:* **Training-serving skew** — computing features once in BigQuery and serving identical values for offline training and `<10ms` online inference.

[← Previous: BigQuery](./04-bigquery.md) | [Back to Roadmap](./README.md) | [Next: 5-Pillar Architecture & Cost Comparison →](./06-architecture-and-cost-comparison.md)
