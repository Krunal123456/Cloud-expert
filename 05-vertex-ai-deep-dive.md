# 05 — Google Cloud Vertex AI Deep Dive (Noob to Expert)

> **Goal of this module:** Demystify Machine Learning & Generative AI on Google Cloud, and master every component of **Vertex AI** — from calling Gemini in 5 lines of Python to RAG with Vector Search, Agent Engine, Model Garden, Custom Training on GPUs/TPUs, Pipelines, Feature Store, and Endpoint cost optimization.

[← Previous: BigQuery Deep Dive](./04-bigquery-deep-dive.md) | [Back to Roadmap](./README.md) | [Next: Cloud & Cost Comparison →](./06-cloud-and-cost-comparison.md)

---

## Table of Contents
1. [Level 0 (Noob): What Is Vertex AI? (The AI Factory Analogy)](#level-0-noob-what-is-vertex-ai)
2. [Level 1: The Two Sides of Vertex AI (GenAI vs Custom MLOps)](#level-1-the-two-sides-of-vertex-ai)
3. [Level 2: Generative AI & Agentic Stack (Model Garden, Gemini, Grounding, RAG, Agent Engine)](#level-2-generative-ai--agentic-stack)
4. [Level 2: Vector Search & Embeddings](#level-2-vector-search--embeddings)
5. [Level 2: Classic & Custom MLOps Stack (Workbench, Feature Store, Training, Pipelines, Endpoints)](#level-2-classic--custom-mlops-stack)
6. [Level 3 (Expert): Hardware Choice (GPUs vs TPUs), Security & Cost Traps](#level-3-expert-hardware-choice-security--cost-traps)
7. [Level 3 (Expert): Python SDK Snippets (Gemini, Context Caching, Vector Search)](#level-3-expert-python-sdk-snippets)
8. [Level 4: Vertex AI Decision Matrix & Self-Check](#level-4-vertex-ai-decision-matrix--self-check)

---

## Level 0 (Noob): What Is Vertex AI?

Imagine you want to build AI into your product. Previously, you had to stitch together 10 messy tools: a Jupyter notebook on one VM, data prep somewhere else, GPU training scripts, a model storage bucket, a serving container, and monitoring.

**Vertex AI** is Google Cloud's **unified, end-to-end AI/ML platform** — "an entire AI factory under one roof."
It supports three types of users:
1. **Prompt / API Developers ("I just want an LLM"):** Call **Gemini**, **Imagen**, **Veo**, or partner models like **Claude** or **Llama** via a single serverless API — zero GPUs to manage!
2. **RAG & Agent Builders ("I want AI that knows my company's data & takes actions"):** Connect Gemini to your PDFs/BigQuery/APIs using **Vertex AI Search**, **Vector Search**, **Grounding**, and **Agent Engine**.
3. **ML Engineers / Data Scientists ("I train my own PyTorch/XGBoost models"):** Manage notebooks (**Workbench / Colab Enterprise**), **Feature Store**, distributed **GPU/TPU Training**, **Pipelines**, **Model Registry**, and autoscaling **Prediction Endpoints**.

### Key Beginner Vocabulary in 60 Seconds
- **Training:** Teaching a model patterns from historical data (heavy compute, runs periodically).
- **Inference / Prediction:** Asking the trained model to answer a new question or classify a new image (must be fast & cheap per call!).
- **Fine-Tuning:** Taking an already-smart foundation model (like Gemini Flash or Llama) and adapting its tone/domain behavior on your specific examples.
- **Embeddings:** Turning text, images, or audio into lists of numbers (vectors, e.g., 768 or 1,536 numbers) so computers can measure *meaning similarity* ("dog" is close to "puppy", far from "refrigerator").
- **RAG (Retrieval-Augmented Generation):** Looking up relevant snippets from *your* private database first, pasting them into the prompt, and asking the LLM to answer using those facts (reduces hallucinations!).

---

## Level 1: The Two Sides of Vertex AI

```mermaid
flowchart TB
    Data["Data Foundation\nCloud Storage + BigQuery"] --> GenAI["GenAI & Agent Stack\nGemini API, Model Garden, Grounding,\nVector Search, Agent Engine"]
    Data --> MLOps["Custom MLOps Stack\nWorkbench, Feature Store, Custom Training,\nPipelines, Model Registry, Endpoints"]
    GenAI --> Apps["Your Apps & Users\nServerless Token Billing / Runtime"]
    MLOps --> Apps
    Hardware["Compute Layer\nNVIDIA GPUs (L4, A100, H100, B200)\nGoogle TPUs (v5e, v5p, v6e Trillium, Ironwood)"] --> MLOps
```

---

## Level 2: Generative AI & Agentic Stack

### 1. Model Garden (200+ Models in One Marketplace)
- **First-Party Google Models:** **Gemini** (multimodal text/code/image/video/audio reasoning), **Gemma** (open weights), **Imagen** (image generation/editing), **Veo** (video generation), **Chirp** (speech), **Embeddings**.
- **Partner Models (MaaS — Model-as-a-Service, serverless API):** **Anthropic Claude** family, Mistral, AI21, etc. — billed right on your GCP invoice with enterprise VPC/IAM guarantees and **zero data training on your prompts**!
- **Open-Weights Models (One-Click Self-Hosted):** **Meta Llama**, DeepSeek, Qwen, Whisper, Stable Diffusion — deploy onto your own dedicated GPUs/TPUs in your VPC with one click.

### 2. Vertex AI Studio & Gemini Capabilities
- **Prompt Management & Controlled Generation:** Force Gemini to output **strict valid JSON** matching your exact Pydantic/OpenAPI schema (no brittle regex parsing!).
- **Context Caching (Massive Cost Saver!):** If every user prompt sends the same 100,000-token codebase, system manual, or video, cache that prefix on Vertex AI so subsequent queries pay **a fraction of normal input token costs** and respond much faster!
- **Batch Prediction (50% Discount):** Have 500,000 product descriptions to summarize overnight? Submit a JSONL file from GCS or a BigQuery table as an async Batch job — typically **~50% cheaper** than real-time online calls!
- **Provisioned Throughput (PT):** Pay a flat subscription rate for guaranteed tokens-per-second (no noisy-neighbor rate limits `429 Resource Exhausted`) for mission-critical apps.

### 3. Grounding & Vertex AI Search
- **Grounding with Google Search:** Let Gemini verify facts against live Google Search results and return clickable source citations! *(Carry an add-on per-1,000-grounding-calls fee on top of tokens — verify budget before enabling on every casual message!)*
- **Grounding with Enterprise Data / Vertex AI Search:** Point at GCS buckets, BigQuery, SharePoint, Confluence, or websites; Google automatically chunks, embeds, indexes, and performs hybrid keyword+semantic search with enterprise access controls (ACL respect!).

### 4. Vertex AI Agent Engine (formerly Reasoning Engine / Agent Builder)
- Managed runtime to deploy **multi-step AI agents** (built with Google ADK, LangGraph, CrewAI, LlamaIndex, or custom Python).
- Handles tool/function execution, **Sessions & Memory Bank** (long-term user preferences across conversations), tracing/observability, and auto-scaling runtime (`vCPU-hour + GiB-hour` + model tokens).

### 5. GenAI Evaluation & Safety
- **Rapid Evaluation Service:** Score your prompts and fine-tuned models automatically using **pointwise** or **pairwise LLM-as-a-judge** metrics (groundedness, coherence, instruction following, safety) rather than eyeballing 50 outputs manually.
- **Safety Filters & Responsible AI:** Built-in configurable blocking thresholds (hate, harassment, PII, prompt-injection shields via Model Armor).

---

## Level 2: Vector Search & Embeddings

When building custom RAG or recommendation engines over **millions or billions** of items:
1. Convert documents/images into vectors using Vertex AI **Text/Multimodal Embedding models**.
2. Load vectors into **Vertex AI Vector Search** (powered by Google's **ScaNN** — *Scalable Nearest Neighbors* — algorithm, giving millisecond search across billions of vectors).
3. **Supports Streaming Index Updates:** Add/update/delete vectors in seconds (no waiting hours for batch index rebuilds) + **Hybrid Search** (combines semantic vector similarity + sparse keyword/BM25 filtering like `price < 50 AND category = 'shoes'`).

> [!WARNING]
> **Vector Search Cost Gotcha:** Unlike serverless Gemini APIs, deployed Vector Search Index Endpoints run on **dedicated serving nodes billed 24/7 per node-hour** (even at 0 QPS!). For small prototypes (<100K docs), storing vectors in **BigQuery (`VECTOR_SEARCH`)** or **Cloud SQL (`pgvector`)** is vastly cheaper than running dedicated Vector Search nodes!

---

## Level 2: Classic & Custom MLOps Stack

1. **Vertex AI Workbench & Colab Enterprise:**
   - Managed JupyterLab environments inside your VPC (no public IPs, IAM-authenticated, automatic idle shutdown so you don't burn GPU bills overnight!).
2. **AutoML (No-Code / Low-Code):**
   - Upload tabular data (or images/text/video) and let Google automatically run neural architecture search and hyperparameter tuning. Great baseline before writing custom PyTorch! *(Note: Tabular AutoML can be pricey for training hours — compare against BigQuery ML XGBoost first!)*
3. **Vertex AI Feature Store:**
   - **The Problem:** Data scientists compute `"user_7d_avg_spend"` in BigQuery during training, then engineers re-implement it slightly differently in Python for live inference (**training-serving skew** — silently ruins accuracy!).
   - **The Solution:** Define features once in BigQuery/Feature Store; serve them identically for **offline batch training** and **low-latency online inference** (`<10ms` via Bigtable/optimized online serving).
4. **Custom Training & Hyperparameter Tuning (Vizier):**
   - Package any PyTorch / JAX / TensorFlow / Scikit-Learn training script in a Docker container (or pre-built Google container), specify GPUs (`L4`, `A100`, `H100`, `B200`) or **Cloud TPUs**, and submit!
   - **Spot VMs in Custom Training:** Enable Spot/Preemptible training with GCS checkpointing to slash GPU training costs by **60–70%**!
5. **Vertex AI Pipelines (Managed Kubeflow Pipelines):**
   - Orchestrate reproducible DAGs (`Ingest → Validate → Train → Evaluate → Conditional Deploy`) with full **Vertex ML Metadata** lineage ("which exact dataset & commit produced model v14?").
6. **Model Registry & Prediction Endpoints:**
   - Central versioned catalog of models.
   - **Online Endpoints:** Real-time REST/gRPC serving with **traffic splitting** (canary deploy: 95% v1, 5% v2), autoscaling replicas, and private VPC endpoints.
   - **Model Monitoring:** Automatically alerts you when live production inputs drift away from training distributions (**training-serving skew** & **feature drift**).

---

## Level 3 (Expert): Hardware Choice, Security & Cost Traps

### Choosing the Right AI Hardware on Vertex AI
| Workload | Best Choice | Why |
| :--- | :--- | :--- |
| Standard LLM apps, chat, extraction, vision | **Serverless Gemini API** (Flash / Pro) | Zero infra management, scale-to-zero, Context Caching, Batch 50% off |
| Open-weight LLM inference (7B–70B, e.g., Llama/Gemma) | **NVIDIA L4** (budget) or **H100 / TPU v5e / v6e Trillium** (high throughput) | `L4` (24 GB VRAM) is the cost-efficiency king for smaller models; `v5e`/`v6e` excel at cost-per-token at scale |
| Frontier model pre-training / massive fine-tuning | **TPU v5p / Trillium / Ironwood** or **A3/A4 (`H100` / `B200`)** | Huge HBM + ultra-fast ICI / NVLink interconnects |
| Classic tabular ML (churn, fraud, forecasting) | **BigQuery ML** or **CPU (`N4` / `C4A`)** | Zero GPU needed; XGBoost/LightGBM train fast on CPUs! |

### Enterprise Security Checklist (Why Banks Use Vertex AI Instead of Consumer APIs)
- **Zero Data Retention for Training:** Google guarantees prompts and fine-tuning data sent to Vertex AI are **never used to train public Gemini models**.
- **VPC Service Controls (VPC-SC):** Put a security perimeter around Vertex AI + GCS + BigQuery so even stolen credentials cannot exfiltrate data outside your VPC.
- **Data Residency:** Pin processing & model endpoints to a specific region (e.g., `europe-west1` or `us-central1`), though note *Global Endpoints* offer higher availability/quota if regional pinning isn't legally required.
- **CMEK:** Encrypt fine-tuned models, Vector Search indexes, and training artifacts with your own Cloud KMS keys.

### Top 4 Vertex AI Cost Traps
1. **Leaving Custom Endpoints or Vector Search Nodes Deployed 24/7:** An idle `H100` or Vector Search node bills every single hour! Undeploy dev endpoints or scale to 0 where supported (`min_replica_count = 0` on eligible CPU/GPU setups, or delete endpoints after testing).
2. **Leaving Workbench GPUs Running Over the Weekend:** Always enable **Idle Shutdown** (e.g., 60 minutes) on Vertex AI Workbench instances!
3. **Not Using Context Caching or Gemini Flash:** Sending a 50K-token prompt to a flagship Pro model when Flash + Context Caching solves the task at 1/10th the price!
4. **Always-On Google Search Grounding:** Grounding calls add per-1,000-request surcharges — trigger grounding *only* when the query actually needs live web facts (via tool calling).

---

## Level 3 (Expert): Python SDK Snippets

> Using the modern unified **`google-genai`** SDK (`pip install google-genai`) configured for Vertex AI!

```python
import os
from google import genai
from google.genai import types
from pydantic import BaseModel

# Authenticate via Application Default Credentials (ADC) — zero API keys needed!
# Run first: gcloud auth application-default login
client = genai.Client(
    vertexai=True,
    project=os.environ["GOOGLE_CLOUD_PROJECT"],
    location="us-central1",
)

# 1. Structured JSON Output using Pydantic
class CloudRecommendation(BaseModel):
    service: str
    reason: str
    estimated_tier: str

response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="We have 50 TB of logs queried twice a month. Which GCP storage class?",
    config=types.GenerateContentConfig(
        response_mime_type="application/json",
        response_schema=CloudRecommendation,
        temperature=0.1,
    ),
)
print(response.text)

# 2. Generate Text Embeddings for RAG
embed_res = client.models.embed_content(
    model="text-embedding-005",
    contents=["How does BigQuery partitioning reduce query costs?"],
)
print("Embedding dimensions:", len(embed_res.embeddings[0].values))
```

*(Note: Use `gemini-2.5-flash` / latest available Gemini model ID in your target region via Model Garden.)*

---

## Level 4: Vertex AI Decision Matrix & Self-Check

| Need | Best Vertex AI Path |
| :--- | :--- |
| Call top LLM with zero ops | **Vertex AI Gemini / Partner MaaS API** |
| Q&A over 10,000 company PDFs in 1 day | **Vertex AI Search / Grounding** |
| Custom billion-vector RAG / recommendations | **Vertex AI Vector Search** (or `pgvector`/BigQuery for <100K rows) |
| Multi-step agent with tools & memory | **Vertex AI Agent Engine** |
| Custom PyTorch/JAX training + CI/CD MLOps | **Custom Training (Spot) + Vertex AI Pipelines + Registry + Endpoints** |

### Quick Self-Check
1. **Your startup has 15,000 PDF chunks for a RAG chatbot with low traffic. Should you deploy Vertex AI Vector Search on dedicated index nodes?**
   - *Answer:* Usually **no** at that small scale! Dedicated Vector Search nodes bill 24/7 hourly even when idle; **BigQuery Vector Search** or **Cloud SQL (`pgvector`)** is far more cost-effective until you reach high QPS or millions of vectors.
2. **You are running an overnight pipeline summarizing 200,000 customer tickets with Gemini. How do you cut the cost roughly in half?**
   - *Answer:* Use **Vertex AI Batch Prediction** (and **Context Caching** if sharing a massive static prompt/rubric across all 200K rows).
3. **What problem does Vertex AI Feature Store solve?**
   - *Answer:* **Training-serving skew** and feature duplication — ensuring the exact same feature transformations are used during offline model training and sub-10ms online serving.

[← Previous: BigQuery Deep Dive](./04-bigquery-deep-dive.md) | [Back to Roadmap](./README.md) | [Next: Cloud & Cost Comparison →](./06-cloud-and-cost-comparison.md)
