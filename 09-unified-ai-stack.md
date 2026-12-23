# 09 — Unified AI Stack & Multi-Model Positioning

> **Goal of this module:** Understand Google Cloud's end-to-end **Unified AI Stack** — from **AI Hypercomputer** hardware up to **Model Garden**, multi-model APIs (**Gemini**, **Anthropic Claude**, **OpenAI GPT**, and open-weights models), and an objective, public-documentation comparison of **Vertex AI / Gemini Platform** vs **AWS Bedrock** vs **Azure OpenAI / AI Foundry**.

[← Previous: Labs & Case Studies](./08-hands-on-labs-and-scenarios.md) | [Back to Roadmap](./README.md) | [Next: Gemini Enterprise & Agents →](./10-gemini-enterprise-agents.md)

> [!NOTE]
> This module uses strictly **public Google Cloud documentation and architectural concepts**. No internal sales decks, confidential battlecards, or need-to-know materials are included.

---

## Table of Contents
1. [Level 0 (Noob): What Is a Unified AI Stack?](#level-0-noob-what-is-a-unified-ai-stack)
2. [Level 1: The 4 Layers of Google Cloud's AI Stack](#level-1-the-4-layers-of-google-clouds-ai-stack)
3. [Level 2: Model Garden & Multi-Model Choice (Gemini, Claude, OpenAI, Open Weights)](#level-2-model-garden--multi-model-choice-gemini-claude-openai-open-weights)
4. [Level 3 (Expert): Vertex AI vs AWS Bedrock vs Azure OpenAI](#level-3-expert-vertex-ai-vs-aws-bedrock-vs-azure-openai)
5. [Level 3 (Expert): Multi-Model Evaluation, Governance & Cost Routing](#level-3-expert-multi-model-evaluation-governance--cost-routing)
6. [Level 4: Decision Matrix & Self-Check](#level-4-decision-matrix--self-check)

---

## Level 0 (Noob): What Is a Unified AI Stack?

Imagine building a restaurant chain:
- You can either buy stoves from one vendor, plumbing from another, recipes from a third, and point-of-sale software from a fourth — then spend months connecting them.
- Or you can use a **vertically integrated kitchen** where hardware, cooking models, safety checks, and serving counters are engineered to work together out of the box.

That is Google Cloud's **Unified AI Stack** concept:
1. **Infrastructure layer (`AI Hypercomputer`):** TPUs, NVIDIA GPUs, high-bandwidth networking, and AI-optimized storage.
2. **Model layer (`Model Garden`):** First-party models (**Gemini**, **Gemma**), managed partner models (**Anthropic Claude**, **OpenAI GPT**), and open-weights models (**Llama**, **DeepSeek**, **Mistral**).
3. **Platform & Data layer (`Gemini Platform / Vertex AI + BigQuery + GCS`):** Training, tuning, RAG, Vector Search, evaluations, logging, and agent orchestration.
4. **Workplace & App layer (`Gemini Enterprise + Workspace Studio`):** Ready-to-use enterprise search, connectors, and AI agents for employees.

---

## Level 1: The 4 Layers of Google Cloud's AI Stack

```mermaid
flowchart TD
    L4["Layer 4: Workforce & Apps (Gemini Enterprise, Workspace Studio, CX Agents)"]
    L3["Layer 3: Platform & Data (Gemini Platform / Vertex AI, Agent Runtime, BigQuery, GCS)"]
    L2["Layer 2: Model Choice (Gemini, Gemma, Anthropic Claude, OpenAI GPT, Open Weights)"]
    L1["Layer 1: AI Hypercomputer (Cloud TPUs, NVIDIA GPUs, Jupiter Fabric, GKE, Hyperdisk)"]
    L1 --> L2
    L2 --> L3
    L3 --> L4
```

### Why Stack Integration Matters Technically
- **Co-designed compute & storage:** Training and serving jobs connect directly to **Cloud Storage** (with Anywhere Cache and Hierarchical Namespace) and **BigQuery** (analytics, embeddings, and offline features), minimizing cross-cloud copy lag.
- **One control plane for governance:** IAM, VPC Service Controls, Cloud Logging, request-response logging, and Cloud Billing budgets sit across infrastructure, models, and deployed agents.
- **Open choice at every layer:** Teams can run JAX, PyTorch, or vLLM on TPUs or GPUs, deploy Hugging Face / open-weights models inside their VPC, or consume serverless Model-as-a-Service (MaaS) APIs with zero infrastructure management.

Official public references:
- [AI Hypercomputer overview](https://docs.cloud.google.com/ai-hypercomputer/docs/overview)
- [AI Infrastructure](https://cloud.google.com/ai-infrastructure)
- [Gemini platform overview](https://docs.cloud.google.com/gemini/platform/overview)

---

## Level 2: Model Garden & Multi-Model Choice (Gemini, Claude, OpenAI, Open Weights)

Google Cloud's **Model Garden** acts as a single catalog to discover, test, customize, and deploy models across three licensing and hosting modes:

| Model Track | Representative Models | Hosting & Enablement | Best Fit & Key Public Details |
| :--- | :--- | :--- | :--- |
| **First-Party Google** | Gemini family, Gemma (open weights), Imagen, Veo | Serverless API (or self-host Gemma on GPU/TPU) | Native multimodality (text, code, image, audio, video), long context, Context Caching, Batch API, tight BigQuery/GCS grounding |
| **Partner MaaS / Marketplace** | Anthropic Claude, OpenAI GPT models | Project-specific **Cloud Marketplace entitlements** | Multi-model flexibility under unified GCP billing; Claude supports FedRAMP High authorization boundary and request-response logging; OpenAI models expose Responses / Chat Completions APIs, prompt caching (implicit & explicit), and Zero Data Retention options |
| **Open-Weights / Self-Deployed** | Meta Llama, DeepSeek, Mistral, Hugging Face models | Serverless MaaS (select models) or dedicated GPU/TPU endpoints / GKE | Full weight control, custom LoRA fine-tuning, VPC-isolated inference, speculative decoding, and Compute Engine reservations/CUDs |

### Important Operational Gotcha (Partner Model Enablement)
> [!WARNING]
> Partner model enablement is **project-specific via Cloud Marketplace entitlements** — not just a global API toggle. Per public docs, `gcloud ai model-garden models list` returns the public Model Garden catalog rather than filtering strictly by your project's enabled Marketplace entitlements. Verify enablement on the model card in Google Cloud Console before rolling out to production.

### Multi-Model Prompt Caching & Observability Differences
- **Gemini models:** Support Context Caching for large static prefixes (codebases, legal docs, video) and async Batch Prediction (~50% lower cost for offline jobs).
- **OpenAI models on Gemini platform:** Implement **model-side prompt caching** (implicit automatic prefix caching and explicit cache controls on the Responses API) and support separate abuse monitoring / Zero Data Retention configuration.
- **Anthropic Claude on Google Cloud:** Supports **30-day request-response logging** (prompts/completions for misuse auditing) or **metadata-only inference logging** (token counts, latency, errors without storing prompts).

```bash
# List public catalog entries available in Model Garden
gcloud ai model-garden models list --limit=20

# Inspect Gemini platform API reference endpoint
# Service: aiplatform.googleapis.com
```

Official public references:
- [Model Garden overview](https://docs.cloud.google.com/gemini/platform/models/model-garden)
- [Anthropic's Claude on Google Cloud](https://docs.cloud.google.com/gemini/platform/models/partner-models/claude)
- [OpenAI GPT Models on Gemini platform](https://docs.cloud.google.com/gemini/platform/models/partner-models/openai)
- [Model Garden pricing](https://cloud.google.com/model-garden/pricing)

---

## Level 3 (Expert): Vertex AI vs AWS Bedrock vs Azure OpenAI

Enterprise architects frequently evaluate all three hyperscalers side by side. Below is an objective summary based on public platform positioning:

| Evaluation Axis | Google Cloud (`Vertex AI / Gemini Platform`) | AWS (`Amazon Bedrock`) | Microsoft Azure (`Azure OpenAI / AI Foundry`) |
| :--- | :--- | :--- | :--- |
| **Core Architecture Strength** | End-to-end **AI + Data + MLOps** stack (AI Hypercomputer TPUs/GPUs, BigQuery, Pipelines, Feature Store, Agent Runtime) | Broad **serverless multi-model API** tightly integrated into existing AWS IAM, S3, Lambda & Bedrock Agents/AgentCore | Deep integration with **Microsoft 365, Entra ID, Copilot**, and enterprise governance for OpenAI-first shops |
| **First-Party & Flagship Silicon** | Gemini multimodal models + **Cloud TPUs** alongside NVIDIA GPUs | Amazon Nova models + AWS Trainium/Inferentia alongside NVIDIA GPUs | Tight OpenAI partnership + Phi open models + NVIDIA GPUs |
| **Partner & Open Models** | Model Garden: Gemini, Gemma, Claude, OpenAI GPT, Llama, DeepSeek, Mistral, Hugging Face | Bedrock Marketplace: Claude, Llama, Mistral, Cohere, Amazon Nova & custom imports | AI Foundry catalog: OpenAI GPT, Mistral, Llama, Cohere, DeepSeek & open models |
| **Where It Typically Fits Best** | Organizations wanting unified data-to-AI (BigQuery/GCS), multimodal Gemini workloads, TPU/GPU custom training, and end-to-end MLOps | Organizations standardized on AWS data/compute wanting serverless multi-model APIs with minimal operational overhead | Organizations deeply invested in Microsoft 365, Azure AD/Entra ID, and Microsoft compliance workflows |

> [!TIP]
> **Neutral Architect Rule:** Avoid "one model forever" lock-in. Wrap model calls behind a clean internal adapter or gateway interface, benchmark **latency, accuracy, token cost, and data residency** against your actual eval dataset, and pick the hyperscaler closest to your **data gravity** (where BigQuery/S3/OneLake data already lives) to avoid unnecessary egress fees.

---

## Level 3 (Expert): Multi-Model Evaluation, Governance & Cost Routing

A pragmatic multi-model production pattern routes each request by complexity and policy rather than sending everything to the largest frontier model:

1. **Fast / high-volume routing:** Classify, extract JSON, summarize tickets, and route tools with fast low-cost models (e.g., Gemini Flash tier or distilled small open models).
2. **Complex reasoning / coding escalation:** Route ambiguous legal, multi-step math, or deep coding synthesis to higher-reasoning tiers (Gemini Pro, Claude, or OpenAI reasoning models via Model Garden).
3. **Structured evaluation loop:** Track automated metrics (faithfulness, groundedness, JSON schema pass rate, latency p95, and cost per 1,000 requests) before switching model versions.
4. **Compliance & logging guardrails:** Decide explicitly whether a workload requires **metadata-only logging** (no prompt payload stored) or **30-day request-response logging**, plus regional endpoints and Zero Data Retention settings where supported.

---

## Level 4: Decision Matrix & Self-Check

| Question / Scenario | Recommended Path |
| :--- | :--- |
| Need multimodal PDF/video/audio understanding + BigQuery data grounding | **Gemini** on Vertex AI / Gemini Platform |
| Team already uses OpenAI SDK/Responses API and wants GCP billing + governance | **OpenAI GPT models** via Model Garden on Gemini Platform |
| Regulated workload requiring Claude within FedRAMP High boundary | **Anthropic Claude** via Cloud Marketplace entitlement on Google Cloud |
| Need full control of weights, custom LoRA tuning, and strict VPC isolation | **Open-weights** (`Gemma`, `Llama`, `Mistral`, `DeepSeek`) on dedicated GPUs/TPUs or GKE |
| Deciding between Vertex AI, AWS Bedrock, and Azure OpenAI | Score against **data gravity, existing IAM/governance, required models, residency, and measured eval cost** |

### Self-Check Questions
1. **Why might `gcloud ai model-garden models list` show a partner model even if your API call fails?**
   - *Answer:* Partner models are enabled per project via **Cloud Marketplace entitlements**; the CLI lists the full public catalog, not your project's enabled entitlements.
2. **When should you pick open-weights self-hosting over serverless MaaS?**
   - *Answer:* When you need custom weight fine-tuning, strict VPC-only execution, predictable sustained utilization with Reservations/CUDs, or custom serving optimizations (e.g., speculative decoding).
3. **What is the difference between Gemini Context Caching and OpenAI model-side prompt caching on Google Cloud?**
   - *Answer:* Both cut repeated-prefix cost and latency, while OpenAI implements **implicit/explicit prompt caching inside the model** (including Responses API cache controls) rather than the Gemini platform cache layer.
