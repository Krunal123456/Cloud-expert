// Public-safe Resource Hub mapping the 3 new study tracks strictly to official public Google Cloud / Workspace docs.
// Internal/NTK decks, competitive battlecards, corp portals, and go/ links are intentionally excluded from this public repo.
window.GCP_RESOURCES = {
  tracks: [
    {
      id: "ai-stack",
      name: "Unified AI Stack & Multi-Model",
      badge: "Track 1",
      moduleId: "09-ai-stack",
      tagline: "AI Hypercomputer, Model Garden (Gemini, Claude, OpenAI, open weights), and objective multi-cloud platform architecture."
    },
    {
      id: "agents-awt",
      name: "Gemini Enterprise & Agent Platform",
      badge: "Track 2",
      moduleId: "10-agents",
      tagline: "ACL-aware enterprise search, Agent Runtime, ADK, A2A, MCP, Agent Gateway, Workspace Studio, and AWT use cases."
    },
    {
      id: "pricing-finops",
      name: "Pricing, Capacity & Commercials",
      badge: "Track 3",
      moduleId: "11-pricing",
      tagline: "Pricing Calculator, Cost Estimator Agent, public Pricing 101 math, CUDs vs Reservations, egress, and FinOps governance."
    }
  ],
  items: [
    // Track 1 — Unified AI Stack & Multi-Model (6 public-safe entries)
    {
      id: "res-ai-unified-stack",
      track: "ai-stack",
      type: "Architecture",
      title: "Unified AI Stack & AI Hypercomputer",
      summary: "End-to-end overview of Google Cloud's integrated AI infrastructure spanning Cloud TPUs, NVIDIA GPUs, storage, and open ML frameworks.",
      moduleId: "09-ai-stack",
      moduleAnchor: "level-1-the-4-layers-of-google-clouds-ai-stack",
      toolView: "playground",
      toolArg: "vertex",
      docUrl: "https://docs.cloud.google.com/ai-hypercomputer/docs/overview",
      docLabel: "AI Hypercomputer Docs",
      tags: ["TPU", "GPU", "AI Hypercomputer", "Full Stack"]
    },
    {
      id: "res-ai-platform-overview",
      track: "ai-stack",
      type: "Architecture",
      title: "AI Platforms Overview (Vertex AI vs Bedrock vs Azure)",
      summary: "Objective architectural guide comparing Google Cloud's Gemini platform / Vertex AI, AWS Bedrock, and Azure OpenAI / AI Foundry.",
      moduleId: "09-ai-stack",
      moduleAnchor: "level-3-expert-vertex-ai-vs-aws-bedrock-vs-azure-openai",
      toolView: "calculator",
      toolArg: "vertex",
      docUrl: "https://docs.cloud.google.com/gemini/platform/overview",
      docLabel: "Gemini Platform Overview",
      tags: ["Multi-Cloud", "Bedrock", "Azure OpenAI", "Vertex AI"]
    },
    {
      id: "res-ai-claude-partner",
      track: "ai-stack",
      type: "Guide",
      title: "Anthropic Claude on Google Cloud",
      summary: "Partner model enablement via Cloud Marketplace entitlements, FedRAMP High authorization boundary, and 30-day vs metadata-only logging.",
      moduleId: "09-ai-stack",
      moduleAnchor: "level-2-model-garden--multi-model-choice-gemini-claude-openai-open-weights",
      toolView: "explorer",
      toolArg: "vertex",
      docUrl: "https://docs.cloud.google.com/gemini/platform/models/partner-models/claude",
      docLabel: "Claude on GCP Docs",
      tags: ["Claude", "Marketplace", "FedRAMP High", "Partner Model"]
    },
    {
      id: "res-ai-model-garden",
      track: "ai-stack",
      type: "Guide",
      title: "Model Garden Catalog & Self-Deployed Open Weights",
      summary: "Discover, tune, and deploy Gemini, Gemma, Llama, DeepSeek, Mistral, and Hugging Face models via serverless MaaS or dedicated VPC endpoints.",
      moduleId: "09-ai-stack",
      moduleAnchor: "level-2-model-garden--multi-model-choice-gemini-claude-openai-open-weights",
      toolView: "cli-builder",
      toolArg: "vertex",
      docUrl: "https://docs.cloud.google.com/gemini/platform/models/model-garden",
      docLabel: "Model Garden Docs",
      tags: ["Model Garden", "Open Weights", "Llama", "Gemma"]
    },
    {
      id: "res-ai-openai-choice",
      track: "ai-stack",
      type: "Guide",
      title: "OpenAI GPT Models & Multi-Model Choice Guide",
      summary: "Using OpenAI GPT models on Gemini platform with Responses / Chat Completions APIs, implicit & explicit prompt caching, and Zero Data Retention.",
      moduleId: "09-ai-stack",
      moduleAnchor: "multi-model-prompt-caching--observability-differences",
      toolView: "playground",
      toolArg: "vertex",
      docUrl: "https://docs.cloud.google.com/gemini/platform/models/partner-models/openai",
      docLabel: "OpenAI on GCP Docs",
      tags: ["OpenAI", "Prompt Caching", "ZDR", "Multi-Model"]
    },
    {
      id: "res-ai-infra-pricing",
      track: "ai-stack",
      type: "Tool",
      title: "AI Infrastructure & Model Garden Pricing Reference",
      summary: "Public pricing and product entry point for first-party Gemini models, Context Caching, Batch API, and AI Hypercomputer infrastructure.",
      moduleId: "09-ai-stack",
      moduleAnchor: "level-3-expert-multi-model-evaluation-governance--cost-routing",
      toolView: "calculator",
      toolArg: "vertex",
      docUrl: "https://cloud.google.com/model-garden/pricing",
      docLabel: "Model Garden Pricing",
      tags: ["Routing", "Evaluation", "Cost", "Gemini"]
    },

    // Track 2 — Gemini Enterprise & Agent Platform (6 public-safe entries)
    {
      id: "res-ag-platform-hub",
      track: "agents-awt",
      type: "Architecture",
      title: "Gemini Enterprise Agent Platform",
      summary: "Official hub for building, scaling, governing, and optimizing enterprise-grade AI agents grounded in company data (`aiplatform.googleapis.com`).",
      moduleId: "10-agents",
      moduleAnchor: "level-1-gemini-enterprise--agent-platform-architecture",
      toolView: "playground",
      toolArg: "vertex",
      docUrl: "https://docs.cloud.google.com/gemini/platform",
      docLabel: "Gemini Platform Docs",
      tags: ["Agent Platform", "Build", "Scale", "Govern"]
    },
    {
      id: "res-ag-use-cases",
      track: "agents-awt",
      type: "Use Cases",
      title: "Gemini Enterprise Connectors & Hero Use Cases",
      summary: "Cross-app knowledge discovery over SharePoint, Jira Cloud, and Confluence Cloud with ACL-aware answers and Agent Gallery templates.",
      moduleId: "10-agents",
      moduleAnchor: "level-3-expert-enterprise--smb-hero-use-case-library",
      toolView: "explorer",
      toolArg: "vertex",
      docUrl: "https://docs.cloud.google.com/gemini/enterprise/docs",
      docLabel: "Gemini Enterprise Docs",
      tags: ["AWT", "SharePoint", "Jira", "Use Cases"]
    },
    {
      id: "res-ag-workspace-studio",
      track: "agents-awt",
      type: "Guide",
      title: "Workspace Studio & Agent Distribution",
      summary: "Design, manage, and share no-code AI agents directly inside Gmail, Docs, and Chat with Google Workspace Studio and Admin Console DLP controls.",
      moduleId: "10-agents",
      moduleAnchor: "level-2-workspace--agents-distribution-workspace-studio--admin-controls",
      toolView: "playground",
      toolArg: "vertex",
      docUrl: "https://workspace.google.com/studio/",
      docLabel: "Workspace Studio",
      tags: ["Workspace", "Flows", "No-Code", "Distribution"]
    },
    {
      id: "res-ag-smb-workforce",
      track: "agents-awt",
      type: "Use Cases",
      title: "SMB & Workforce AI Agents Blueprint",
      summary: "Practical workforce adoption patterns for smaller teams: sales follow-up flows, HR/IT helpdesks, and Gemini agent + minis in Workspace.",
      moduleId: "10-agents",
      moduleAnchor: "level-3-expert-enterprise--smb-hero-use-case-library",
      toolView: "challenges",
      toolArg: "vertex",
      docUrl: "https://workspace.google.com/gemini/",
      docLabel: "Workspace Gemini Agents",
      tags: ["SMB", "Gems", "Productivity", "Adoption"]
    },
    {
      id: "res-ag-gateway-mcp",
      track: "agents-awt",
      type: "Guide",
      title: "Agent Gateway, Registry & Remote MCP Governance",
      summary: "Control agent-to-agent and agent-to-tool traffic across Agent Runtime, Gemini Enterprise, GKE, Cloud Run, and cross-cloud MCP servers.",
      moduleId: "10-agents",
      moduleAnchor: "level-2-build-scale--govern-adk-a2a-mcp-registry-gateway",
      toolView: "explorer",
      toolArg: "vertex",
      docUrl: "https://docs.cloud.google.com/gemini/platform/govern/gateways/agent-gateway-overview",
      docLabel: "Agent Gateway Docs",
      tags: ["Agent Gateway", "MCP", "Agent Identity", "Security"]
    },
    {
      id: "res-ag-demo-a2a",
      track: "agents-awt",
      type: "Demo Flow",
      title: "ADK & Agent2Agent (A2A) Demo & Creation Guide",
      summary: "Step-by-step guide to creating an AgentCard + AgentExecutor A2A service, deploying to Agent Runtime, and running a 10-minute safe live demo.",
      moduleId: "10-agents",
      moduleAnchor: "level-3-expert-live-demo--agent-creation-blueprint",
      toolView: "playground",
      toolArg: "vertex",
      docUrl: "https://docs.cloud.google.com/gemini/platform/build/runtime/create-an-a2a-agent",
      docLabel: "A2A Agent Docs",
      tags: ["ADK", "A2A", "Agent Runtime", "Demo"]
    },

    // Track 3 — GCP Pricing, Capacity & Commercials (5 public-safe entries)
    {
      id: "res-pr-calculator",
      track: "pricing-finops",
      type: "Tool",
      title: "Google Cloud Pricing Calculator (Live Tool)",
      summary: "Official web estimator for Compute Engine, GKE, Cloud Storage, BigQuery, networking, and databases with shareable team estimate links.",
      moduleId: "11-pricing",
      moduleAnchor: "level-1-google-cloud-pricing-calculator--cost-estimator-agent",
      toolView: "calculator",
      toolArg: "compute",
      docUrl: "https://cloud.google.com/products/calculator",
      docLabel: "Open Pricing Calculator",
      tags: ["Calculator", "Estimates", "Live Tool"]
    },
    {
      id: "res-pr-estimate-docs",
      track: "pricing-finops",
      type: "Guide",
      title: "Official Cost Estimation Docs & Estimator Agent",
      summary: "How to link a Cloud Billing account for custom rates, use the Cost estimator agent (Preview), grant IAM roles, and export SKU-level cost_estimate.csv.",
      moduleId: "11-pricing",
      moduleAnchor: "level-1-google-cloud-pricing-calculator--cost-estimator-agent",
      toolView: "calculator",
      toolArg: "vertex",
      docUrl: "https://docs.cloud.google.com/billing/docs/how-to/estimate-costs",
      docLabel: "Cost Estimation Docs",
      tags: ["Cost Estimator", "Billing IAM", "CSV Export"]
    },
    {
      id: "res-pr-cuds-reservations",
      track: "pricing-finops",
      type: "Guide",
      title: "Capacity Reservations & Committed Use Discounts",
      summary: "Why CUDs lower price without holding zonal capacity, resource-based vs spend-based CUDs, project sharing, and attaching GPU/Local SSD reservations.",
      moduleId: "11-pricing",
      moduleAnchor: "level-2-cuds-vs-capacity-reservations-why-both-matter",
      toolView: "playground",
      toolArg: "compute",
      docUrl: "https://docs.cloud.google.com/compute/docs/instances/reservations-with-commitments",
      docLabel: "Reservations + CUDs Docs",
      tags: ["CUDs", "Reservations", "Capacity", "GPU"]
    },
    {
      id: "res-pr-101-examples",
      track: "pricing-finops",
      type: "Guide",
      title: "Pricing 101: Compute, Storage, Egress & BigQuery",
      summary: "Public list-price anchors covering SUD eligibility traps, disk/IP billing when stopped, tiered internet egress, and BigQuery Editions slot-hour rates.",
      moduleId: "11-pricing",
      moduleAnchor: "level-2-public-pricing-101--compute-storage-egress--bigquery-examples",
      toolView: "playground",
      toolArg: "bigquery",
      docUrl: "https://cloud.google.com/vpc/network-pricing",
      docLabel: "VPC Network Pricing",
      tags: ["Egress", "Compute", "Storage", "BigQuery"]
    },
    {
      id: "res-pr-finops-governance",
      track: "pricing-finops",
      type: "Guide",
      title: "FinOps Readiness, CUD Analysis & Commercial Governance",
      summary: "Cloud Billing export to BigQuery, budgets/alerts, tracking Marketplace entitlements, and avoiding the 7 hidden cloud estimation gaps.",
      moduleId: "11-pricing",
      moduleAnchor: "level-3-expert-the-7-estimation-gaps--finops-governance-checklist",
      toolView: "challenges",
      toolArg: "compute",
      docUrl: "https://docs.cloud.google.com/docs/cuds",
      docLabel: "CUDs Billing Docs",
      tags: ["FinOps", "Budgets", "BigQuery Export", "Commercials"]
    }
  ]
};
