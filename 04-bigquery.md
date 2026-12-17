# 04 — Google BigQuery Deep Dive (Noob to Expert)

> **Goal of this module:** Understand why BigQuery revolutionized data warehousing, how its serverless engine (Colossus + Capacitor + Dremel + Borg + Jupiter) scans petabytes in seconds, how to cut query bills 99% with Partitioning & Clustering, when to switch On-Demand → Editions (Slots) and Logical → Physical Storage, and how Time Travel, BI Engine, BigLake, BQML, and BigFrames work.

[← Previous: Cloud Storage](./03-cloud-storage.md) | [Back to Roadmap](./README.md) | [Next: Vertex AI →](./05-vertex-ai.md)

---

## Table of Contents
1. [Level 0 (Noob): What Is BigQuery? (Row OLTP vs Columnar Capacitor OLAP)](#level-0-noob-what-is-bigquery)
2. [Level 1: Inside BigQuery (Colossus + Dremel + Borg + Jupiter)](#level-1-inside-bigquery)
3. [Level 2: Core Speed & Cost Weapons (Partitioning, Clustering, STRUCT/ARRAY, Materialized Views)](#level-2-core-speed--cost-weapons)
4. [Level 2: Pricing Models — On-Demand vs Editions (Slots) & Logical vs Physical Storage](#level-2-pricing-models)
5. [Level 2: Advanced Ecosystem — Streaming, Time Travel, BI Engine, BigLake, BQML, BigFrames](#level-2-advanced-ecosystem)
6. [Level 2: Security & Governance](#level-2-security--governance)
7. [Level 3 (Expert): SQL Cost & Performance Golden Rules](#level-3-expert-sql-cost--performance-golden-rules)
8. [Level 3 (Expert): Essential `bq` CLI & SQL Snippets](#level-3-expert-essential-bq-cli--sql-snippets)
9. [Level 4: Decision Matrix & Self-Check](#level-4-decision-matrix--self-check)

---

## Level 0 (Noob): What Is BigQuery?

![Sketch: Row-Oriented OLTP vs Columnar Capacitor OLAP](./app/sketches/04-bq-oltp-vs-olap-capacitor.svg)

Suppose you run an e-commerce platform:
- **Operational Database (OLTP — like Postgres running on GCE/GKE/Cloud SQL):** Built for *thousands of tiny instant lookups/writes*: `"Find order #99412"` or `"Decrement inventory by 1"`. It stores data **row-by-row**. Ask Postgres to sum revenue across **50 billion rows** and it stalls or crashes.
- **Data Warehouse (OLAP — Google BigQuery):** Built for *analytics across billions or trillions of rows*: `"What was our average cart value by city over the last 5 years?"` It stores data **column-by-column** (`Capacitor`) and spreads your SQL query across thousands of CPUs simultaneously!

### Why BigQuery Feels Effortless
- **100% Serverless:** Zero clusters to size, zero disks to resize, zero `VACUUM` or index maintenance, and **\$0 compute when idle** on On-Demand pricing.
- **Scales From 10 MB to 10 Petabytes:** Query a tiny CSV or a multi-petabyte table with standard SQL (`GoogleSQL`).

---

## Level 1: Inside BigQuery

![Sketch: Inside BigQuery — Separated Compute & Storage Over Petabit Fiber](./app/sketches/04-bq-dremel-colossus-jupiter.svg)

Traditional warehouses tightly coupled CPUs to local disks. BigQuery **completely separates Compute from Storage**, joined by Google's petabit network:

1. **Colossus (Storage):** Google's distributed filesystem storing tables redundantly across multiple failure domains.
2. **Capacitor (Columnar File Format):**
   - Stores all `id` values together, all `country` values together, and all `price` values together.
   - **Why it saves 98%:** If a table has 100 columns and you run `SELECT country, SUM(price)`, BigQuery **reads ONLY those 2 columns** and skips the other 98 completely!
3. **Dremel (Query Execution Engine):** Converts your SQL into an execution tree (Root → Mixers → Leaf slots) so hundreds or thousands of workers aggregate chunks in parallel.
4. **Borg (Cluster Orchestrator):** Dynamically assigns temporary **Slots** (vCPU + RAM execution units) to your query in milliseconds and frees them the instant it finishes.
5. **Jupiter (Network):** Petabit-scale data center fabric streaming terabytes per second from Colossus into Dremel slots.

---

## Level 2: Core Speed & Cost Weapons

![Sketch: BigQuery Cost & Speed Weapons — Partitioning, Clustering & STRUCT/ARRAY](./app/sketches/04-bq-partition-cluster-struct.svg)

### 1. Resource Hierarchy
`Project` → `Dataset` (*where geographic region/multi-region is locked!*) → `Table` / `View` / `Materialized View` / `Model`.
*(Note: Standard BigQuery SQL cannot directly `JOIN` a `US` multi-region table with an `europe-west1` table!)*

### 2. Partitioning (Chop the Table Into Date Drawers)
- Splits one giant table into physical segments by `DATE`/`TIMESTAMP`, ingestion time (`_PARTITIONTIME`), or integer range.
- When you filter `WHERE event_date = '2026-12-01'`, BigQuery **prunes** (skips) the other 999 days — turning a **10 TB (\$62.50)** scan into a **10 GB (\$0.06)** scan!
- **Mandatory Best Practice:** Set `require_partition_filter = TRUE` on large tables so nobody accidentally triggers a full-table scan.

### 3. Clustering (Sort Inside Each Partition)
- Sorts and groups rows inside each partition by up to **4 columns** (e.g., `CLUSTER BY country, user_id`).
- Supports high-cardinality IDs, **auto-reclusters in the background for free**, and skips storage blocks that don't match your `WHERE` filter.

### 4. Nested & Repeated Fields (`STRUCT` and `ARRAY`)
- Shuffling billions of rows across workers for `JOIN`s is slow and slot-heavy.
- Denormalize 1-to-many tables (`orders` + `order_items`) into `ARRAY<STRUCT<...>>` so an order and all line items live inside one row — **5–10× faster queries with zero JOIN shuffle!**

### 5. Views vs. Materialized Views
- **Standard View:** Saved SQL query — re-scans base table bytes every time it's queried.
- **Materialized View (MV):** Pre-computes aggregated KPIs, **incrementally refreshes automatically**, and uses **Smart Tuning** (even if analysts query the raw base table, BigQuery silently rewrites the query to read the tiny MV!).

---

## Level 2: Pricing Models

![Sketch: BigQuery Pricing Levers, Physical Storage Compression & Time Travel](./app/sketches/04-bq-pricing-and-time-travel.svg)

BigQuery bills **Compute** and **Storage** separately.

### 1. Compute Pricing: On-Demand vs. Editions (Slots)
| Model | How You Are Billed | List Price (US Baseline) | Best For |
| :--- | :--- | :--- | :--- |
| **On-Demand** | **Bytes scanned** by your SQL (BigQuery loans up to ~2,000 slots dynamically!) | **\$6.25 / TiB scanned** (**First 1 TiB/mo FREE**) | Ad-hoc exploration, spiky queries, startups (< ~200 TiB/mo) |
| **Standard Edition** | **Slot-hours** (per-second billing, 1-min min, autoscaling up to 1,600 slots) | **~\$0.04 / slot-hour** (no 1-yr/3-yr CUDs) | Basic reporting & dev/test with predictable ceiling |
| **Enterprise Edition** | **Slot-hours** (Baseline + Autoscaling, **1-yr/3-yr CUDs**) | **~\$0.06 / slot-hour** (lower with commitments) | Production enterprise BI, column/row governance, BI Engine, cross-region DR |
| **Enterprise Plus** | **Slot-hours** (Strictest compliance, CMEK, global DR SLA) | **~\$0.10 / slot-hour** | Regulated finance, healthcare, mission-critical workloads |

> [!TIP]
> **When Editions Beats On-Demand:** Scanning **100 TiB/mo** On-Demand = `100 × $6.25` = **\$625/mo**. Running **100 Enterprise slots** 3 hrs/day (`9,000 slot-hrs`) = **\$540/mo** (less with CUDs!). Above ~200–300 TiB/mo scanned, **Editions** saves massively.

### 2. Storage Pricing: Long-Term Auto-Drop & Logical vs. Physical
- **First 10 GiB/month FREE.**
- **Automatic ~50% Long-Term Discount:** Any table or **individual partition** untouched for **90 consecutive days** automatically drops ~50% in storage rate! *(Appending to today's partition does NOT reset the 90-day timer on yesterday's partition!)*
- **Logical vs. Physical Billing (Set at Dataset Level):**
  - **Logical (Default):** Bills **uncompressed** data (~\$0.020–\$0.023/GiB Active, ~\$0.010–\$0.016/GiB Long-term).
  - **Physical:** Bills **compressed** Capacitor bytes on disk + Time Travel bytes (~\$0.04/GiB Active, ~\$0.02/GiB Long-term).
  - **Expert Trick:** BigQuery compresses JSON/event tables **4×–10×**! Whenever compression exceeds **>2×** (check `INFORMATION_SCHEMA.TABLE_STORAGE`), switching to **Physical** cuts storage bills **50–80%**!

---

## Level 2: Advanced Ecosystem

1. **Ingestion (`bq load` vs Storage Write API):**
   - Batch loading Parquet/Avro/CSV/JSON from **Cloud Storage (`bq load`)** is **FREE**!
   - Real-time streaming uses the gRPC **Storage Write API** (first **2 TB/month free**, exactly-once delivery, instant queryability).
2. **Time Travel (7 Days) + Fail-Safe (+7 Days):**
   - Query or restore tables at any millisecond in the past **7 days** (`FOR SYSTEM_TIME AS OF ...`) — saves you from accidental `DELETE`/`DROP` mistakes! Followed by 7 days of Support Fail-Safe.
3. **BI Engine:** In-memory vectorized RAM cache inside BigQuery giving **sub-second dashboards** for Looker, Looker Studio, Tableau, and Power BI.
4. **BigLake & BigQuery Omni:** Query Apache **Iceberg**, Delta Lake, and Parquet files directly in **Cloud Storage** (or S3/Azure via Omni) *without ingesting/duplicating data*, while enforcing column/row security!
5. **BigQuery ML (`BQML`) & Remote Gemini SQL:** Train regression/XGBoost/K-Means/ARIMA_PLUS models in SQL (`CREATE MODEL`), or call **Vertex AI Gemini** straight from SQL (`ML.GENERATE_TEXT`) over millions of rows!
6. **BigFrames (`bigframes.pandas`):** Python library with `pandas`/`scikit-learn` syntax that pushes all computation into BigQuery so data scientists analyze 100 TB without blowing laptop RAM.

---

## Level 2: Security & Governance

- **Authorized Views / Authorized Datasets:** Share aggregated KPIs without granting `SELECT` on raw PII tables.
- **Column-Level Policy Tags & Dynamic Data Masking:** Tag sensitive columns (`ssn`, `email`); unauthorized analysts automatically see `NULL`, hashed values, or `***-**-1234`!
- **Row-Level Access Policies:** `CREATE ROW ACCESS POLICY` ensures regional teams see only rows matching their region on the same shared table.

---

## Level 3 (Expert): SQL Cost & Performance Golden Rules

1. **NEVER `SELECT *` on On-Demand!** Remember: `LIMIT 5` does **NOT** reduce bytes scanned or cost — use **Table Preview** (free) or list exact columns!
2. **Always Dry-Run First:** `bq query --dry_run` checks exact bytes scanned for \$0 before running.
3. **Filter Directly on Partition Columns:** Write `WHERE event_date >= '2026-12-01'`, NOT `WHERE EXTRACT(YEAR FROM event_date) = 2026` (wrapping columns in functions defeats pruning!).
4. **Set Safety Caps:** Enforce `--maximum_bytes_billed` and project/user daily **Custom Quotas** so one runaway query can't burn thousands of dollars.
5. **Use `APPROX_COUNT_DISTINCT()`** instead of exact `COUNT(DISTINCT)` on billion-row aggregations when ~99.5% precision suffices.
6. **Avoid `ORDER BY` Without `LIMIT` Inside CTEs** and filter/aggregate before `JOIN`ing massive tables.

---

## Level 3 (Expert): Essential `bq` CLI & SQL Snippets

```sql
-- 1. Create a Partitioned + Clustered table with mandatory partition filter
CREATE TABLE `my_project.analytics.events` (
  event_id STRING,
  event_date DATE,
  country STRING,
  user_id STRING,
  revenue NUMERIC
)
PARTITION BY event_date
CLUSTER BY country, user_id
OPTIONS (
  require_partition_filter = TRUE,
  partition_expiration_days = 730
);

-- 2. Time Travel: Recover accidentally deleted rows from 2 hours ago
CREATE OR REPLACE TABLE `my_project.analytics.events_recovered` AS
SELECT *
FROM `my_project.analytics.events`
FOR SYSTEM_TIME AS OF TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 2 HOUR);

-- 3. Check compression ratio before enabling Physical storage billing
SELECT
  table_name,
  ROUND(active_logical_bytes / POW(1024, 3), 2) AS active_logical_gib,
  ROUND(active_physical_bytes / POW(1024, 3), 2) AS active_physical_gib,
  ROUND(SAFE_DIVIDE(active_logical_bytes, active_physical_bytes), 2) AS compression_ratio
FROM `my_project.analytics.INFORMATION_SCHEMA.TABLE_STORAGE`;
```

```bash
# 1. Dry-run a query ($0 cost check!)
bq query --use_legacy_sql=false --dry_run \
  'SELECT country, SUM(revenue) FROM `my_project.analytics.events` WHERE event_date = "2026-12-01" GROUP BY 1'

# 2. Enforce a strict 10 GB scan safety cap
bq query --use_legacy_sql=false --maximum_bytes_billed=10737418240 \
  'SELECT country, SUM(revenue) FROM `my_project.analytics.events` WHERE event_date = "2026-12-01" GROUP BY 1'

# 3. Free batch load of Parquet files from Cloud Storage
bq load --source_format=PARQUET my_project:analytics.events_staging gs://my-bucket/events/*.parquet

# 4. Switch dataset from Logical to Physical storage billing
bq update --storage_billing_model=PHYSICAL my_project:analytics
```

---

## Level 4: Decision Matrix & Self-Check

| Need | Best Choice |
| :--- | :--- |
| Analytical SQL over GBs to Petabytes | **BigQuery** |
| Low/spiky query volume (< ~200 TiB/mo scanned) | **BigQuery On-Demand** (\$6.25/TiB, 1 TiB/mo free) |
| Heavy predictable enterprise BI + governance | **BigQuery Enterprise Edition** (Slots + CUDs) |
| High-compression JSON/log datasets (>2× compression) | **Physical Storage Billing** (`--storage_billing_model=PHYSICAL`) |
| Querying Iceberg/Parquet in Cloud Storage without copying | **BigLake** |

### Quick Self-Check
1. **An analyst runs `SELECT * FROM huge_table LIMIT 5` on an unpartitioned 10 TB table using On-Demand pricing. How much is billed?**
   - *Answer:* **All 10 TB (~\$62.50)!** `LIMIT` restricts output rows only; `SELECT *` still reads every column.
2. **A daily-partitioned table receives new appends for 2 years, never modifying past partitions. What happens to partitions older than 90 days?**
   - *Answer:* Each untouched partition automatically drops ~50% into **Long-Term Storage** pricing!
3. **Why is batch loading from GCS (`bq load`) preferred over streaming when real-time freshness isn't required?**
   - *Answer:* Batch loads from GCS into BigQuery are **FREE** (using shared slots), whereas streaming above the 2 TB Storage Write API free tier incurs per-GB ingestion fees.

[← Previous: Cloud Storage](./03-cloud-storage.md) | [Back to Roadmap](./README.md) | [Next: Vertex AI →](./05-vertex-ai.md)
