# 10 — Gemini Enterprise & Agent Platform (AWT Concepts)

> **Goal of this module:** Master how organizations build, distribute, govern, and scale enterprise AI agents using **Gemini Enterprise**, **Gemini Enterprise Agent Platform** (**Agent Runtime**, **ADK**, **A2A**, **MCP**, **Agent Registry**, **Agent Gateway**), and **Google Workspace Studio** — complete with practical **Enterprise & SMB Agentic Workplace Transformation (AWT)** use cases and a repeatable demo playbook.

[← Previous: Unified AI Stack](./09-unified-ai-stack.md) | [Back to Roadmap](./README.md) | [Next: Pricing & Cost Estimation →](./11-pricing-capacity-commercials.md)

> [!NOTE]
> This module uses strictly **public Google Cloud & Google Workspace documentation**. No internal sales decks, confidential pitches, or corp-only demo links are included.

---

## Table of Contents
1. [Level 0 (Noob): Assistant vs Agent vs Agentic Workplace](#level-0-noob-assistant-vs-agent-vs-agentic-workplace)
2. [Level 1: Gemini Enterprise + Agent Platform Architecture](#level-1-gemini-enterprise--agent-platform-architecture)
3. [Level 2: Build, Scale & Govern (ADK, A2A, MCP, Registry, Gateway)](#level-2-build-scale--govern-adk-a2a-mcp-registry-gateway)
4. [Level 2: Workspace + Agents Distribution (Workspace Studio & Admin Controls)](#level-2-workspace--agents-distribution-workspace-studio--admin-controls)
5. [Level 3 (Expert): Enterprise & SMB Hero Use Case Library](#level-3-expert-enterprise--smb-hero-use-case-library)
6. [Level 3 (Expert): Live Demo & Agent Creation Blueprint](#level-3-expert-live-demo--agent-creation-blueprint)
7. [Level 4: Decision Matrix & Self-Check](#level-4-decision-matrix--self-check)

---

## Level 0 (Noob): Assistant vs Agent vs Agentic Workplace

- **Chatbot / Assistant:** Answers questions you type ("Summarize this PDF"). It waits for you and cannot finish a multi-step job across systems.
- **AI Agent:** Reads your goal, checks authorized company data, calls tools/APIs (like Jira, SharePoint, CRM, or BigQuery), asks for confirmation when needed, and completes the workflow.
- **Agentic Workplace:** An organization where **hundreds of specialized agents** (pre-built, no-code Workspace flows, and custom developer agents) collaborate safely under one identity, permission, and governance layer — instead of employees juggling 12 disconnected AI tabs.

---

## Level 1: Gemini Enterprise + Agent Platform Architecture

```mermaid
flowchart LR
    Data["Enterprise Data & SaaS (Workspace, SharePoint, Jira, Confluence, BigQuery)"] --> GE["Gemini Enterprise (ACL-Aware Search + Agent Gallery)"]
    Builders["Builders: No-Code Studio / ADK / Managed Agents API"] --> AR["Agent Platform Runtime (Serverless Scale + Agent Identity)"]
    AR --> Proto["Open Protocols: A2A + Remote MCP"]
    Proto --> GE
    AR --> GW["Agent Gateway + Agent Registry (Policies, Routing, Audit Logs)"]
    GE --> Users["Employees in Web, Gmail, Docs, Chat & Custom Apps"]
```

### Core Capabilities from Public Documentation
- **Gemini Enterprise:** Connects and syncs data from enterprise platforms (including **Microsoft SharePoint**, **Jira Cloud**, and **Confluence Cloud**) to deliver **access-controlled (ACL-enforced)** search results, grounded answers, custom assistants, and out-of-the-box agents in the **Agent Gallery**.
- **Gemini Enterprise Agent Platform:** The developer and platform layer to **build, scale, govern, and optimize** custom agents grounded in enterprise data (`aiplatform.googleapis.com`).
- **Google Workspace Integration:** Distributes agents where people already work (Gmail, Docs, Chat) through **Google Workspace Studio** (formerly Workspace Flows) and the Workspace **Gemini agent & minis**, governed via the **Google Workspace Admin Console**.

Official public references:
- [What is Gemini Enterprise?](https://docs.cloud.google.com/gemini/enterprise/docs)
- [Gemini platform documentation](https://docs.cloud.google.com/gemini/platform)
- [Gemini agents for your workforce](https://cloud.google.com/gemini/agent)

---

## Level 2: Build, Scale & Govern (ADK, A2A, MCP, Registry, Gateway)

### 1. Three Ways Teams Build Agents
| Builder Persona | Tooling | Ideal For |
| :--- | :--- | :--- |
| **Business User / SMB Team** | **Workspace Studio** & low-code **Agent Studio** | Email triage, meeting follow-ups, approval routing, ticket drafting, recurring ops workflows |
| **Platform / App Engineer** | **Managed Agents API** (config-driven) or **Agent Development Kit (`ADK`)** | Custom multi-step tool calling, enterprise API actions, Python/HTTP orchestration |
| **Multi-Team / Cross-Cloud Architect** | **Agent2Agent (`A2A`) Protocol** + **MCP Servers** | Delegating tasks between specialized agents across GKE, Cloud Run, Agent Runtime, and external SaaS |

### 2. Key Open Protocols & Runtime Building Blocks
- **Agent Development Kit (`ADK`) on Agent Runtime:** Build structured, testable agents with tools and state, deploy to managed **Agent Runtime**, and register them into **Gemini Enterprise** (which includes a default **A2A proxy** for registered ADK agents).
- **Agent2Agent (`A2A`) Protocol:** Open standard for interoperable agent-to-agent delegation across frameworks and teams. Key concepts:
  - `AgentCard` — advertises capabilities, skills, and endpoint metadata.
  - `AgentExecutor` — runs the agent task lifecycle.
  - Standard API operations: `on_message_send`, `on_get_task`, `on_cancel_task`, and `on_get_extended_agent_card`.
- **Model Context Protocol (`MCP`) Servers:** Standardized way for agents to discover and invoke external tools and Google Cloud remote MCP servers securely.

### 3. Governance at Enterprise Scale
- **Agent Identity:** Dedicated per-agent identity for least-privilege access to tools, data, and peer A2A agents, visible inside audit logs.
- **Agent Registry:** Central directory to discover and resolve A2A agent endpoints across teams before building orchestrators.
- **Agent Gateway:** Governs agent-to-agent and agent-to-tool traffic across **Agent Runtime**, **Gemini Enterprise**, **GKE**, **Cloud Run**, and cross-cloud environments — enforcing policy, rate/access checks, and centralized logging.
- **Cloud Logging Telemetry:** Records one structured inference log entry per request (model, latency, token metadata, errors) for FinOps and security review.

Official public references:
- [Agents overview (Gemini platform)](https://docs.cloud.google.com/gemini/platform/agents)
- [Agents overview (Gemini Enterprise)](https://docs.cloud.google.com/gemini/enterprise/docs/agents-overview)
- [Create, deploy, and use an A2A agent](https://docs.cloud.google.com/gemini/platform/build/runtime/create-an-a2a-agent)
- [Agent Gateway overview](https://docs.cloud.google.com/gemini/platform/govern/gateways/agent-gateway-overview)
- [Use the Gemini platform remote MCP server](https://docs.cloud.google.com/gemini-enterprise-agent-platform/reference/use-agent-platform-mcp)

---

## Level 2: Workspace + Agents Distribution (Workspace Studio & Admin Controls)

Building a great agent fails if employees never open it. Distribution inside daily tools closes the adoption gap:

- **Google Workspace Studio (formerly Flows):** Visual builder to design, manage, and share AI agents that automate everyday Workspace workflows using Gemini.
- **Gemini agent & specialized minis in Workspace:** Brings outcome-driven delegation directly inside **Gmail, Docs, and Chat** alongside **Gems** for reusable custom assistants.
- **Admin Console Governance:** IT admins manage **Gemini Enterprise** + **Workspace** interactions under `Menu → AI and agents → Settings`, rolling out features selectively by **Users, Groups, or Organizational Units (OUs)**, alongside Data Loss Prevention (**DLP**) controls where supported.

Official public references:
- [Google Workspace Studio](https://workspace.google.com/studio/)
- [Gemini & AI Agents for Work](https://workspace.google.com/gemini/)
- [Introducing the Gemini agent & minis in Workspace](https://workspace.google.com/blog/product-announcements/introducing-the-gemini-agent-and-minis-in-google-workspace)

---

## Level 3 (Expert): Enterprise & SMB Hero Use Case Library

Use cases work best when scoped to a **measurable business outcome**, **clear data connector**, and **least-privilege guardrails**:

| Segment | Hero Use Case | Primary Stack | Success Metric to Track |
| :--- | :--- | :--- | :--- |
| **Enterprise** | **Cross-App Knowledge Assistant** (search policies, tickets & wikis with ACL respect) | Gemini Enterprise + SharePoint/Jira/Confluence connectors | Time-to-answer reduction, citation accuracy |
| **Enterprise** | **Customer Support & CX Triage** (classify, retrieve runbooks, draft replies, escalate) | CX Agent Studio / Agent Assist + RAG + BigQuery logs | First-contact resolution, average handle time |
| **Enterprise** | **Multi-Agent Incident / Ops Orchestrator** (log analyzer delegates to rollback/ticket agent) | ADK + A2A + Agent Runtime + Agent Gateway + Cloud Logging | MTTR reduction, auditability of every action |
| **Enterprise** | **Finance & Procurement Analyst** (compare contracts, query spend tables, flag anomalies) | Gemini Enterprise + BigQuery + Workspace Docs/Sheets | Cycle time per review, anomaly recall |
| **SMB** | **Sales Prep & Follow-Up Automation** (pull customer notes, draft recap email & CRM tasks) | Workspace Studio + Gmail/Docs/Chat | Hours saved per rep/week, follow-up SLA |
| **SMB** | **HR / IT Self-Service Helpdesk** (answer onboarding, PTO, laptop setup from Drive docs) | Gemini Enterprise Agent Gallery / Workspace Gems | Ticket deflection rate, employee CSAT |

> [!IMPORTANT]
> **Cost & Security Trap for Agents:** Never estimate an agent from LLM prompt tokens alone. Multi-step loops trigger **multiple model calls, vector/search queries, tool API latency, and logging volume**. Use the Cloud Billing **Cost estimator agent (preview)** alongside the **Pricing Calculator** (covered in [Module 11](./11-pricing-capacity-commercials.md)) and enforce **iteration caps** plus **human-in-the-loop approvals** for destructive writes.

---

## Level 3 (Expert): Live Demo & Agent Creation Blueprint

When demonstrating agent creation to stakeholders (in ~10 minutes using synthetic sample data):

1. **Frame the problem (1 min):** Show the manual tab-switching workflow (email → spreadsheet → wiki → ticket).
2. **Ground in ACL-aware data (2 min):** Connect a sample Drive/Confluence/SharePoint folder or BigQuery view and show **cited answers** honoring permissions.
3. **Build or register the agent (3 min):**
   - For business audiences: assemble a trigger → analyze → draft flow in **Workspace Studio**.
   - For engineering audiences: show an **ADK** agent with an `AgentCard` deployed to **Agent Runtime** and registered in **Gemini Enterprise** (A2A proxy enabled).
4. **Show governance in action (2 min):** Open **Agent Gateway / Admin Console / Cloud Logging** to prove least-privilege Agent Identity, prompt/metadata logging, and human approval before write actions.
5. **Close with cost & rollout scope (2 min):** Walk through pilot OU rollout, evaluation KPIs, and Cloud Billing budget alerts.

```python
# Minimal conceptual skeleton of an ADK / A2A agent registration flow
# (See official docs for current SDK method signatures)
agent_card = {
    "name": "ops-ticket-triager",
    "description": "Classifies support incidents and drafts Jira summaries (read-only by default).",
    "skills": ["classify_severity", "search_runbooks", "draft_ticket_summary"],
    "requires_approval_for": ["create_or_close_ticket"],
}
```

---

## Level 4: Decision Matrix & Self-Check

| Need | Recommended Option |
| :--- | :--- |
| Fast employee Q&A over SharePoint, Jira, Confluence & Drive with ACLs | **Gemini Enterprise** |
| No-code workflow automation right inside Gmail, Docs & Chat | **Google Workspace Studio** |
| Custom Python/HTTP agents with tool orchestration and enterprise scaling | **ADK on Agent Platform Runtime** |
| Cross-team or cross-framework agent delegation | **Agent2Agent (`A2A`) + Agent Registry** |
| Centralized security, policy, and routing across agents & tools | **Agent Gateway + Agent Identity** |

### Self-Check Questions
1. **What does the A2A protocol's `AgentCard` do?**
   - *Answer:* It advertises an agent's capabilities, skills, and endpoint metadata so orchestrators or peer agents can discover and delegate tasks interoperably.
2. **How do you prevent an agent from exposing HR or legal files to unauthorized employees?**
   - *Answer:* Use **ACL-enforced connectors** inside Gemini Enterprise plus dedicated **least-privilege Agent Identity** rather than a single over-privileged service account.
3. **Why use Agent Gateway instead of letting every agent call APIs directly?**
   - *Answer:* Agent Gateway centralizes policy enforcement, access control, routing, and audit visibility across Agent Runtime, Gemini Enterprise, GKE, Cloud Run, and cross-cloud tools.
