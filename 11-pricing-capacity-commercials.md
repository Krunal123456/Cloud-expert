# 11 — GCP Pricing Calculator, Capacity & Cost Estimation

> **Goal of this module:** Master how to estimate, validate, reserve, and govern Google Cloud spend accurately — using the **Google Cloud Pricing Calculator**, the **Cost Estimator Agent (Preview)**, public **Compute / Storage / Egress / BigQuery** worked pricing examples, **CUDs vs Reservations**, and a practical **FinOps & Commercial Readiness Checklist**.

[← Previous: Gemini Enterprise & Agents](./10-gemini-enterprise-agents.md) | [Back to Roadmap](./README.md)

> [!NOTE]
> All rates and processes below come from **public Google Cloud pricing & billing documentation**. Private contract discounts, internal quoting portals, and non-public commercial terms are intentionally excluded.

---

## Table of Contents
1. [Level 0 (Noob): Estimate vs Quote vs Invoice](#level-0-noob-estimate-vs-quote-vs-invoice)
2. [Level 1: Google Cloud Pricing Calculator & Cost Estimator Agent](#level-1-google-cloud-pricing-calculator--cost-estimator-agent)
3. [Level 2: Public Pricing 101 — Compute, Storage, Egress & BigQuery Examples](#level-2-public-pricing-101--compute-storage-egress--bigquery-examples)
4. [Level 2: CUDs vs Capacity Reservations (Why Both Matter)](#level-2-cuds-vs-capacity-reservations-why-both-matter)
5. [Level 3 (Expert): The 7 Estimation Gaps & FinOps Governance Checklist](#level-3-expert-the-7-estimation-gaps--finops-governance-checklist)
6. [Level 4: Decision Matrix & Self-Check](#level-4-decision-matrix--self-check)

---

## Level 0 (Noob): Estimate vs Quote vs Invoice

Before touching a calculator, keep these three numbers separate:
- **Estimate (Planning Projection):** What you expect to spend based on hypothetical usage in the Pricing Calculator or Cost Estimator Agent. **Non-binding.**
- **Discount / Commitment Agreement (CUD / Contract):** A 1- or 3-year rate commitment (or custom enterprise contract attached to your Cloud Billing account) that lowers unit SKU prices.
- **Invoice (Actual Metered Bill):** Strictly what Google Cloud actually metered during the month — including bursts, idle resources, egress, and forgotten test disks.

> [!IMPORTANT]
> Per [Official Cost Estimation Docs](https://docs.cloud.google.com/billing/docs/how-to/estimate-costs): all estimates from the **Cost estimator agent** or **Pricing Calculator** are **non-binding planning projections**, never fixed fees or hard spending limits. Always pair estimates with **Cloud Billing budgets, alerts, and quota limits**.

---

## Level 1: Google Cloud Pricing Calculator & Cost Estimator Agent

### 1. Google Cloud Pricing Calculator (All Infrastructure & Services)
- **URL:** [cloud.google.com/products/calculator](https://cloud.google.com/products/calculator)
- **What it covers:** Compute Engine, GKE, Cloud Storage, BigQuery, Networking/Egress, databases, AI/ML SKUs, and shareable team estimate links/exports.
- **Contract-rate linking:** If your Cloud Billing account has a custom pricing contract, you can **link your billing account** to the calculator (with billing price-view IAM permissions) so projections reflect your contracted SKU rates instead of public list prices.

### 2. Cost Estimator Agent (Preview — Gemini Enterprise Agent Platform)
Located in the Google Cloud Console under **Billing → Cost optimization → Cost estimation**:
- **Purpose:** Generates reference-architecture cost estimates for **Gemini Enterprise Agent Platform** AI agents before you build them.
- **Deterministic pricing math:** The AI agent gathers architecture inputs, while the **Google Cloud pricing engine** calculates every SKU deterministically from your billing account price sheet (contracted rates where covered, public list otherwise) — **the LLM never guesses prices**.
- **SKU-level CSV export:** Download `cost_estimate.csv` showing Component/Item, Product, Display Name, SKU Code, Region, Usage Unit, Base Cost, List Price, Estimated Cost, and Currency.
- **Preview scope boundary:** Currently prices **Gemini Enterprise Agent Platform SKUs only** — estimate companion services (BigQuery, GKE, Cloud Storage, Cloud SQL, Pub/Sub) in the **Pricing Calculator**.

### Required Custom-Role IAM Permissions (Summary)
To view contracted prices in the Pricing Calculator or Cost Estimator Agent, billing admins grant predefined Cloud Billing viewer/estimator roles — or a custom role covering:
- `billing.accounts.get`, `billing.accounts.list` (and `getIamPolicy` / `getSpendingInformation` for the estimator agent)
- `billing.billingAccountPrice.get`, `billing.billingAccountPrices.list`
- `billing.billingAccountServices.get` / `.list`
- `billing.billingAccountSkuGroups.get` / `.list`, `billing.billingAccountSkuGroupSkus.get` / `.list`
- `billing.billingAccountSkus.get` / `.list`

Official public references:
- [Google Cloud Pricing Calculator](https://cloud.google.com/products/calculator)
- [Estimate your monthly costs (Official Docs)](https://docs.cloud.google.com/billing/docs/how-to/estimate-costs)

---

## Level 2: Public Pricing 101 — Compute, Storage, Egress & BigQuery Examples

Use these **illustrative public list-price anchors** to sanity-check estimates before submitting them (always confirm exact regional SKU rates in the live Pricing Calculator):

### Example A — Compute Engine (`n2-standard-8` + Disk)
- Always price **three separate lines**: (1) vCPU + RAM hours, (2) attached Boot/Data disk (`Hyperdisk` or `Persistent Disk` GB + IOPS/throughput), and (3) External IPv4 / egress.
- **SUD Eligibility Trap:** Newer families like `E2`, `N4`, `C3`, and `C4` do **not** receive automatic Sustained Use Discounts (SUDs) — model **1-yr or 3-yr CUDs** (commonly ~37% to ~55–70% off depending on machine class/term) or **Spot VMs** for fault-tolerant batch jobs.
- **Disk Trap:** Stopping a VM stops vCPU/RAM billing, **but attached disks and static external IPs continue billing 24/7**.

### Example B — Cloud Storage & Lifecycle
- Separate **at-rest GB/month**, **Class A/B operations**, **retrieval fees**, **early-deletion minimums** (Nearline 30d, Coldline 90d, Archive 365d), and **replication/egress**.
- For unknown access patterns, compare **Autoclass** against fixed classes with explicit Object Lifecycle rules to avoid Archive early-deletion penalties.

### Example C — Network & Internet Egress (Often Forgotten!)
Public **Premium Tier** internet egress uses tiered pricing (standard North America / Europe reference example from public VPC docs):
- **0–1 TiB:** `$0.12 / GiB`
- **1–10 TiB:** `$0.11 / GiB`
- **10 TiB+:** `$0.085 / GiB`
- *(Regional variations apply — e.g., APAC destinations such as Indonesia/Korea carry higher rates like `$0.19` / `$0.18` per GiB in lower tiers. Compare **Standard Tier** vs **Premium Tier** when latency-sensitive global routing isn't required.)*

### Example D — BigQuery Compute & Storage
From public [BigQuery pricing](https://cloud.google.com/bigquery/pricing) tables (reference rates):
- **On-Demand queries:** `$6.25 / TiB` scanned (always dry-run first!)
- **Editions (per slot-hour, default US reference):**
  - Standard: `$0.04 / slot-hour` (1-yr CUD: `$0.036`)
  - Enterprise: `$0.06 / slot-hour` (1-yr CUD: `$0.054`, 3-yr CUD: `$0.048`)
  - Enterprise Plus: `$0.10 / slot-hour` (1-yr CUD: `$0.09`, 3-yr CUD: `$0.08`)
- **Storage reminder:** Check **Logical vs Physical (compressed)** billing — high-compression analytical tables frequently save significantly on Physical Storage (including Time Travel / fail-safe overhead math!).

Official public references:
- [Compute Engine VM Pricing](https://cloud.google.com/products/compute/pricing)
- [Disk and image pricing](https://cloud.google.com/compute/disks-image-pricing)
- [VPC Network Pricing](https://cloud.google.com/vpc/network-pricing)
- [Network Service Tiers pricing](https://cloud.google.com/network-tiers/pricing)
- [BigQuery Pricing](https://cloud.google.com/bigquery/pricing)

---

## Level 2: CUDs vs Capacity Reservations (Why Both Matter)

One of the most common production mistakes is assuming a discount contract guarantees hardware availability during a launch or GPU crunch.

```mermaid
flowchart LR
    CUD["Committed Use Discount (1-yr or 3-yr CUD)"] --> Price["Locks LOWER PRICE (No zone capacity hold!)"]
    RES["Compute Engine Reservation"] --> Cap["Holds ZONAL CAPACITY (Even when VMs stopped)"]
    Price --> Both["Best Practice for Critical Prod / GPUs: Attach Reservation to Resource-Based CUD"]
    Cap --> Both
```

### Resource-Based vs Spend-Based CUDs
- **Resource-based CUDs:** Commit to a specific machine family, region, vCPU/RAM, or GPU/Local SSD count for 1 or 3 years. Highest discount; can be **shared across projects** under the same Cloud Billing account when sharing is enabled.
- **Spend-based (Flexible) CUDs:** Commit to a dollar-per-hour spend level across eligible services (e.g., Compute Engine flexible CUDs, Dataflow, Cloud Run) for greater architectural flexibility when VM shapes evolve.
- **Order of application:** Google Cloud applies **resource-based commitments first**, then spend-based commitments.
- **GPU & Local SSD Rule:** Per public docs, when committing to GPU or Local SSD resources, **also create zonal reservations and attach them to your commitment** so capacity is guaranteed in that zone.

Official public references:
- [Committed Use Discounts (Cloud Billing)](https://docs.cloud.google.com/docs/cuds)
- [Combine reservations with CUDs](https://docs.cloud.google.com/compute/docs/instances/reservations-with-commitments)
- [Share resource-based CUDs across projects](https://docs.cloud.google.com/compute/docs/committed-use-discounts/share-resource-cuds-across-projects)
- [Analyze CUD effectiveness](https://docs.cloud.google.com/billing/docs/how-to/analyze-cuds)

---

## Level 3 (Expert): The 7 Estimation Gaps & FinOps Governance Checklist

Most real-world cloud bills overshoot initial calculator spreadsheets by 20–35% because spreadsheets price *static hardware* while invoices bill *runtime behavior*:

1. **Omitting internet & cross-region egress** (especially multi-region replication, external API syncs, and CDN misses).
2. **Unbounded BigQuery `SELECT *` scans** driven by BI dashboard auto-refreshes.
3. **Assuming SUDs on ineligible families** (`E2`, `N4`, `C3`, `C4`).
4. **Idle non-prod environments** running 24/7 instead of scheduled start/stop (67% waste vs business hours).
5. **Orphaned disks, snapshots & static IPs** left behind after VM or GKE cleanup.
6. **GKE node pools sized to bloated pod `requests`** instead of right-sized Autopilot/VPA metrics.
7. **Unmodeled AI agent token multipliers** (tool retries, long RAG context, evaluation runs, and always-on Vector Search replicas).

### Commercial & Launch Readiness Checklist
- [ ] Estimate infrastructure in the **Pricing Calculator** + AI agents in the **Cost estimator agent** (export SKU CSV).
- [ ] Add explicit line items for **egress**, **observability/logging**, **backup/DR snapshots**, and a **15–20% contingency buffer** for growth/testing.
- [ ] Set **Cloud Billing budgets & Pub/Sub alerts** (e.g., 50%, 80%, 100%, 120% forecasted).
- [ ] Verify **quotas & zonal reservations** before committing launch dates (especially GPUs/TPUs).
- [ ] Enable **Cloud Billing export to BigQuery** on Day 1 to compare *actual vs estimated* SKU spend weekly.
- [ ] Track **Marketplace entitlements** (e.g., partner AI models) separately from core committed spend.

---

## Level 4: Decision Matrix & Self-Check

| Need | Recommended Tool / Pattern |
| :--- | :--- |
| Full multi-service monthly cost estimate (GCE, GKE, GCS, BQ, VPC) | **Google Cloud Pricing Calculator** (optionally link billing account) |
| Reference-architecture estimate for Gemini Enterprise Agent Platform | **Cost estimator agent (Preview)** in Billing console → export `cost_estimate.csv` |
| Lower price for stable 24/7 VMs with changing shapes | **Spend-based / Flexible CUD** |
| Lower price + guaranteed zonal GPU/Local SSD launch capacity | **Resource-based CUD + attached Zonal Reservation** |
| Post-launch variance tracking against initial estimate | **Cloud Billing export to BigQuery + Budgets & Alerts** |

### Self-Check Questions
1. **Does buying a 3-year Compute Engine CUD guarantee GPU capacity will be available in `us-central1-a`?**
   - *Answer:* No. A CUD lowers **price** only. You must create a **zonal Reservation** (and attach it to the commitment) to guarantee capacity.
2. **Does the Cost estimator agent invent or estimate SKU prices with an LLM?**
   - *Answer:* No. The Google Cloud pricing engine computes estimates deterministically using your Cloud Billing account's actual price sheet (or public list prices for non-contracted SKUs).
3. **Why should you still use the Pricing Calculator alongside the Cost estimator agent?**
   - *Answer:* During Preview, the Cost estimator agent prices **Gemini Enterprise Agent Platform** SKUs only; companion services like BigQuery, GKE, Cloud Storage, and Pub/Sub must be estimated in the Pricing Calculator.
