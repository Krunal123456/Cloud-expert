# 04 — Google BigQuery Deep Dive (Noob to Expert)

> **Goal of this module:** Understand why BigQuery revolutionized data warehousing, how its serverless architecture (Colossus + Dremel + Jupiter + Capacitor) scans petabytes in seconds, how to cut query bills by 90% with Partitioning & Clustering, when to choose On-Demand vs Editions, and how BigLake, BI Engine, BigFrames, and BigQuery ML work.

[← Previous: Cloud Storage Deep Dive](./03-cloud-storage-deep-dive.md) | [Back to Roadmap](./README.md) | [Next: Vertex AI Deep Dive →](./05-vertex-ai-deep-dive.md)

---

## Table of Contents
1. [Level 0 (Noob): What Is BigQuery? (OLTP vs OLAP)](#level-0-noob-what-is-bigquery)
2. [Level 1: How BigQuery Works Under the Hood (Serverless Architecture)](#level-1-how-bigquery-works-under-the-hood)
3. [Level 2: Core Features — Partitioning, Clustering, Nested Data, Materialized Views](#level-2-core-features)
4. [Level 2: Pricing Models — On-Demand vs Editions (Slots) & Logical vs Physical Storage](#level-2-pricing-models)
5. [Level 2: Advanced Ecosystem — Streaming, Time Travel, BI Engine, BigLake, BQML, BigFrames](#level-2-advanced-ecosystem)
6. [Level 2: Security & Governance](#level-2-security--governance)
7. [Level 3 (Expert): SQL Cost & Performance Golden Rules](#level-3-expert-sql-cost--performance-golden-rules)
8. [Level 3 (Expert): Essential `bq` CLI & SQL Snippets](#level-3-expert-essential-bq-cli--sql-snippets)
9. [Level 4: Decision Matrix & Self-Check](#level-4-decision-matrix--self-check)

---

## Level 0 (Noob): What Is BigQuery?

Suppose you run an e-commerce app:
- **Operational Database (OLTP — like Cloud SQL / Postgres / Spanner):** Built for *thousands of tiny instant lookups/writes per second*: `"Find order #99412"` or `"Subtract 1 from stock"`. It stores data **row-by-row**. If you ask Postgres to sum revenue across **50 billion rows**, it chokes and crashes.
- **Data Warehouse (OLAP — Google BigQuery):** Built for *analytics over billions or trillions of rows*: `"What was our average cart value by city over the last 5 years?"` It stores data **column-by-column** and spreads your SQL query across thousands of CPUs simultaneously!

### Why BigQuery Is Magical for Beginners
- **100% Serverless:** You never spin up a cluster, never pick disk sizes, never run `VACUUM` or manage indexes, and never worry about running out of RAM.
- **Zero-Ops Scale:** You can upload 10 MB today and 10 Petabytes next year into the exact same table, and query it using standard SQL (`GoogleSQL`).

---

## Level 1: How BigQuery Works Under the Hood

Traditional databases (and even older cloud warehouses) tightly coupled CPU and local disks. BigQuery completely **separates Storage from Compute**, connected by Google's petabit network:

```mermaid
flowchart TB
    Query["Your SQL Query\nSELECT country, SUM(price)..."] --> Dremel["Dremel Compute Engine\nDynamic Tree of Slots (Workers)"]
    Dremel -->|Reads ONLY needed columns over Jupiter 1+ Tbps/rack Network| Colossus["Colossus Distributed Storage\nCapacitor Columnar Files"]
    Borg["Borg Cluster Manager\nAssigns 100s-1000s of Slots in ms"] --> Dremel
```

### The 5 Pillars Inside BigQuery
1. **Colossus (Storage):** Google's global distributed filesystem. Stores your tables redundantly across multiple failure domains.
2. **Capacitor (Columnar File Format):**
   - Instead of storing `[Row 1: id, name, country, price] [Row 2: id, name, country, price]`, Capacitor stores all `id`s together, all `country`s together, and all `price`s together!
   - **Why this matters:** If a table has 100 columns and your query does `SELECT country, SUM(price)`, BigQuery **skips reading the other 98 columns completely!** That means 98% less disk I/O and 98% lower On-Demand cost!
   - Also enables extreme compression (e.g., repeating `"USA"` millions of times compresses to tiny bits).
3. **Dremel (Query Execution Engine):** Turns your SQL into an execution tree (Root → Mixers → Leaf nodes) so thousands of workers read chunks in parallel and aggregate partial results in seconds.
4. **Borg (Orchestrator):** Google's internal cluster manager (predecessor to Kubernetes) that dynamically hands your query **Slots** (virtual CPUs + RAM units) for the exact few seconds your query runs.
5. **Jupiter (Network):** Petabit-scale data center fabric allowing compute slots to stream terabytes per second from Colossus storage without bottlenecks.

---

## Level 2: Core Features

### 1. Resource Hierarchy Inside BigQuery
`Project` → `Dataset` (like a schema/database; *this is where region/multi-region location is locked!*) → `Table` / `View` / `Materialized View` / `Model` / `Routine`.
*(Note: You CANNOT join tables across different regions in standard BigQuery SQL — e.g., `US` multi-region dataset cannot directly join an `europe-west1` dataset!)*

### 2. Partitioning (Chop the Table Into Folders!)
- **What it is:** Splits one giant table into physical segments based on a column (most commonly a `DATE`/`TIMESTAMP` column, ingestion time `_PARTITIONTIME`, or an integer range).
- **Why you MUST use it:** When you query `WHERE event_date = '2026-12-01'`, BigQuery **prunes** (skips) all other days! Instead of scanning 1,000 days (10 TB = \$62.50), it scans 1 day (10 GB = \$0.06)!
- **Expert Tip:** Always set `require_partition_filter = true` on huge tables so nobody accidentally runs a full-table scan!

### 3. Clustering (Sort Inside Each Partition!)
- **What it is:** Sorts and groups rows inside each partition by up to **4 columns** (e.g., `CLUSTER BY country, user_id`).
- **Why it is awesome:** Unlike partitioning (1 column, max 10,000 partitions), clustering supports high-cardinality columns (`user_id`, `tenant_id`), auto-reclusters in the background **for free**, and lets BigQuery skip blocks that don't match your `WHERE` filter!
- **Bonus:** On On-Demand pricing, BigQuery *automatically estimates pruning savings* — and exact final billing reflects only the pruned blocks read!

### 4. Nested & Repeated Fields (`STRUCT` and `ARRAY`)
- In Postgres, you normalize `orders` and `order_items` into two tables and `JOIN` them.
- In BigQuery, shuffling data across servers for massive `JOIN`s is expensive. Instead, you **denormalize** using `ARRAY<STRUCT<...>>` so an order and all its line items sit together in one row! Queries run 5–10× faster with zero join shuffle.

### 5. Views vs. Materialized Views
- **Standard View:** A saved SQL query. Re-runs the underlying query every time (costs query bytes each time).
- **Materialized View (MV):** Pre-computes and stores aggregated results (e.g., daily sales summary), **automatically refreshes incrementally** when base tables change, and supports **Smart Tuning** (even if a user queries the raw base table, BigQuery silently redirects the query to the tiny MV!).

---

## Level 2: Pricing Models

BigQuery bills **Compute** and **Storage** completely separately.

### 1. Compute Pricing: On-Demand vs. BigQuery Editions
| Model | How You Are Billed | List Price (US Baseline) | Best For |
| :--- | :--- | :--- | :--- |
| **On-Demand** | **Bytes scanned** by your SQL queries (regardless of CPU slots used — BigQuery gives up to ~2,000 slots dynamically!) | **\$6.25 per TiB** scanned (**First 1 TiB / month FREE**) | Ad-hoc exploration, spiky/light workloads, startups, dev environments |
| **Standard Edition** | **Slot-hours** (capacity units; per-second billing, 1-min min) | **~\$0.04 / slot-hour** (Autoscaling; no 1-yr/3-yr CUDs) | Basic reporting, dev/test with predictable cap, max 1,600 slots |
| **Enterprise Edition** | **Slot-hours** (Baseline + Autoscaling, 1-yr/3-yr CUDs available!) | **~\$0.06 / slot-hour** (lower with 1-yr/3-yr commitments) | Production enterprise warehouses, column/row security, BI Engine, cross-region failovers |
| **Enterprise Plus Edition** | **Slot-hours** (Highest SLA, CMEK, strict compliance/DR) | **~\$0.10 / slot-hour** | Regulated banking/healthcare, mission-critical global DR |

> [!TIP]
> **When does Editions beat On-Demand?**
> Suppose you scan **100 TiB/month** On-Demand → `100 × $6.25 = $625/month`. If your workload runs efficiently in 100 slots for 3 hours/day (`100 × 3 × 30 = 9,000 slot-hours`), Enterprise Pay-As-You-Go is `9,000 × $0.06 = $540/month` (and even less with baseline commitments!). Heavy repetitive dashboarding almost always moves to **Editions**, whereas sporadic exploration stays **On-Demand**.

### 2. Storage Pricing: Active vs. Long-Term & Logical vs. Physical (HUGE Cost Lever!)
- **First 10 GiB/month FREE.**
- **Automatic 50% Long-Term Discount:** Any table or **individual partition** not modified for **90 consecutive days** automatically drops ~50% in storage price! *(Appending a new row to today's partition does NOT reset the 90-day clock on yesterday's partition!)*
- **Logical vs. Physical Billing (Configured at Dataset Level):**
  - **Logical (Default):** Billed on **uncompressed** size (~\$0.023/GiB Active, ~\$0.016/GiB Long-term — varies slightly by region, e.g., US \$0.02/\$0.01).
  - **Physical:** Billed on **compressed** Capacitor bytes on disk + Time-Travel bytes (~\$0.04/GiB Active, ~\$0.02/GiB Long-term).
  - **Expert Trick:** BigQuery typically compresses JSON/log/event tables **4× to 10×**! If a dataset achieves **>2× compression**, switching that dataset from Logical to **Physical storage billing** immediately cuts storage costs by **50–80%**! *(Always verify compression ratio via `INFORMATION_SCHEMA.TABLE_STORAGE` first — Time Travel bytes are included in Physical billing, so high-churn/truncate-reload tables might not benefit!)*

---

## Level 2: Advanced Ecosystem

1. **Streaming Ingestion (`Storage Write API`):**
   - Legacy `tabledata.insertAll` charged per MB and had eventual consistency quirks. Modern **BigQuery Storage Write API** uses gRPC streams for **exactly-once semantics**, lower cost (first 2 TB/month free!), and immediate queryability within seconds.
2. **Time Travel & Fail-Safe:**
   - **Time Travel:** Query or restore a table as it looked at any millisecond in the last **7 days** (configurable 2–7 days) using `FOR SYSTEM_TIME AS OF`! Accidentally ran `DELETE FROM users` without a `WHERE`? Time travel restores it instantly!
   - **Fail-Safe:** Extra **7 days** after Time Travel expires where Google Support can perform emergency disaster recovery.
3. **BI Engine:**
   - An in-memory vectorized analysis service inside BigQuery that caches hot columns in RAM to give **sub-second response times** for Looker, Looker Studio, Tableau, and Power BI dashboards without spinning up external OLAP cubes.
4. **BigLake & BigQuery Omni:**
   - **BigLake:** Query Apache **Iceberg**, Delta Lake, and Parquet files sitting directly in **Cloud Storage** (or AWS S3 / Azure Blob via **BigQuery Omni**) using BigQuery SQL *without copying data into BigQuery storage*, while still enforcing column/row-level security!
5. **BigQuery ML (BQML) & Remote AI Models:**
   - Build and run ML models (Linear/Logistic Regression, XGBoost, K-Means, ARIMA_PLUS forecasting) using pure SQL (`CREATE MODEL ...`) — zero Python or data movement!
   - Even better: call **Vertex AI Gemini** directly from SQL (`SELECT * FROM ML.GENERATE_TEXT(MODEL my_gemini_model, TABLE customer_reviews)`) to summarize, classify, or extract JSON from millions of rows!
6. **BigFrames (`bigframes.pandas`):**
   - Python library that looks like `pandas` and `scikit-learn`, but translates your Python code into BigQuery SQL & BQML behind the scenes — letting data scientists process 100 TB in a notebook without crashing local RAM!

---

## Level 2: Security & Governance

- **IAM Levels:** Grant access at Project, Dataset, Table, or View level.
- **Authorized Views / Authorized Datasets:** Share aggregated analytics (e.g., `sales_summary`) with a team without giving them `SELECT` access to raw PII tables (`raw_customers`).
- **Column-Level Security (Policy Tags) & Dynamic Data Masking:** Tag `ssn` or `email` columns with Data Catalog Policy Tags; analysts without the `Fine-Grained Reader` role automatically see `NULL` or masked `***-**-1234` or hashed values!
- **Row-Level Access Policies:** `CREATE ROW ACCESS POLICY` so `region_manager_eu` automatically sees only `WHERE region = 'EU'` on the exact same shared table.

---

## Level 3 (Expert): SQL Cost & Performance Golden Rules

1. **NEVER `SELECT *` on On-Demand!** Always select only the columns you need (`SELECT user_id, amount`). Remember: `LIMIT 10` does **NOT** reduce bytes scanned or cost! (BigQuery still scans the full columns before taking 10 rows — use **Table Preview** in the UI for free!).
2. **Always Dry-Run Before Big Queries:** In CLI (`bq query --dry_run`) or the Console validator badge, see exact GB/TiB scanned *before* paying a cent.
3. **Filter on Partition Columns First:** Ensure your `WHERE` clause filters on the partition column directly (`WHERE event_date >= '2026-12-01'`), NOT wrapped in a function (`WHERE EXTRACT(YEAR FROM event_date) = 2026` can defeat partition pruning!).
4. **Avoid `ORDER BY` Without `LIMIT` Inside Subqueries/CTEs:** Sorting billions of rows forces all data through a single slot bottleneck.
5. **Use `APPROX_COUNT_DISTINCT()` Instead of `COUNT(DISTINCT)`** when 99.5% accuracy is fine — dramatically faster and uses far less slot memory on billions of rows.
6. **Set Maximum Bytes Billed (`--maximum_bytes_billed`)** or custom project/user daily **Custom Quotas** so a runaway intern query can't burn \$5,000 in 10 seconds!
7. **Watch Out for Self-Joins & Cross Joins:** Filter and aggregate *before* joining large tables.

---

## Level 3 (Expert): Essential `bq` CLI & SQL Snippets

### Partitioned + Clustered Table + Dry Run + Time Travel
```sql
-- 1. Create an optimized Partitioned & Clustered table with mandatory partition filter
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

-- 2. Time Travel: Recover accidentally deleted data from 2 hours ago!
CREATE OR REPLACE TABLE `my_project.analytics.events_recovered` AS
SELECT *
FROM `my_project.analytics.events`
FOR SYSTEM_TIME AS OF TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 2 HOUR);

-- 3. Check compression ratio before switching dataset to Physical storage billing
SELECT
  table_name,
  ROUND(active_logical_bytes / POW(1024, 3), 2) AS active_logical_gib,
  ROUND(active_physical_bytes / POW(1024, 3), 2) AS active_physical_gib,
  ROUND(SAFE_DIVIDE(active_logical_bytes, active_physical_bytes), 2) AS compression_ratio
FROM `my_project.analytics.INFORMATION_SCHEMA.TABLE_STORAGE`;
```

### Useful `bq` CLI Commands
```bash
# 1. Dry-run a query to check exact bytes scanned ($0 cost!)
bq query --use_legacy_sql=false --dry_run \
  'SELECT country, SUM(revenue) FROM `my_project.analytics.events` WHERE event_date = "2026-12-01" GROUP BY 1'

# 2. Run query with a strict 10 GB cost safety cap
bq query --use_legacy_sql=false --maximum_bytes_billed=10737418240 \
  'SELECT country, SUM(revenue) FROM `my_project.analytics.events` WHERE event_date = "2026-12-01" GROUP BY 1'

# 3. Load a Parquet file from Cloud Storage into BigQuery (free batch load!)
bq load --source_format=PARQUET my_project:analytics.events_staging gs://my-bucket/events/*.parquet

# 4. Switch a dataset from Logical to Physical storage billing
bq update --storage_billing_model=PHYSICAL my_project:analytics
```

---

## Level 4: Decision Matrix & Self-Check

| Need | Best Choice |
| :--- | :--- |
| Transactional app backend (high-QPS row inserts/updates) | **Cloud SQL** or **Cloud Spanner** (NOT BigQuery!) |
| Analytical SQL over GBs to Petabytes | **BigQuery** |
| Low/spiky query volume (< ~100 TiB/mo scanned) | **BigQuery On-Demand** (\$6.25/TiB, 1 TiB free) |
| Heavy predictable enterprise BI + governance | **BigQuery Enterprise Edition** (Slots + CUDs) |
| Querying Iceberg/Parquet in GCS/S3 without ingestion | **BigLake / BigQuery Omni** |

### Quick Self-Check
1. **Your junior analyst runs `SELECT * FROM huge_table LIMIT 5` on an unpartitioned 10 TB table using On-Demand pricing. How much data are they billed for?**
   - *Answer:* **All 10 TB (~$62.50)!** `LIMIT` does NOT stop BigQuery from scanning all columns; `SELECT *` reads every column.
2. **You have a table receiving daily appends for 2 years, never touching old partitions. What happens to storage costs on partitions older than 90 days?**
   - *Answer:* Each untouched partition automatically drops ~50% into **Long-Term Storage** pricing!
3. **Why is batch loading data from GCS into BigQuery (`bq load`) so popular?**
   - *Answer:* Standard BigQuery **batch load jobs are FREE** (using shared slots), unlike streaming inserts which cost per MB (above 2 TB free tier on Storage Write API).

[← Previous: Cloud Storage Deep Dive](./03-cloud-storage-deep-dive.md) | [Back to Roadmap](./README.md) | [Next: Vertex AI Deep Dive →](./05-vertex-ai-deep-dive.md)
