window.GCP_INTERACTIVE_DATA = {
  machines: [
    {
      series: "E2",
      category: "Budget / Shared",
      arch: "x86 (Intel/AMD)",
      ramPerVcpu: "0.5 - 8 GiB",
      maxScale: "32 vCPU / 128 GB",
      disk: "Persistent Disk (pd-*)",
      sud: "No",
      cud: "Flex / Resource CUD",
      bestFor: "Dev/test, tiny web servers, e2-micro Always-Free tier",
      layman: "The economy hatchback — cheapest ride for light everyday errands."
    },
    {
      series: "N4",
      category: "General Purpose v4",
      arch: "x86 Intel Emerald Rapids",
      ramPerVcpu: "2 / 4 / 8 GiB + Custom",
      maxScale: "80+ vCPU / 640+ GB",
      disk: "Hyperdisk Balanced",
      sud: "No (Use Flex/Res CUD)",
      cud: "Flex / Resource CUD",
      bestFor: "Modern production web apps, microservices, APIs, standard DBs",
      layman: "The modern everyday SUV — balanced speed, flexible sizing, Titanium offload."
    },
    {
      series: "C4",
      category: "Compute-Optimized v4",
      arch: "x86 Intel Emerald Rapids",
      ramPerVcpu: "~3.75 - 7.5 GiB",
      maxScale: "192 vCPU / 1.5 TB RAM",
      disk: "Hyperdisk Balanced/Extreme",
      sud: "No (Use Flex/Res CUD)",
      cud: "Flex / Resource CUD",
      bestFor: "Latency-sensitive APIs, relational DBs, game servers, caching",
      layman: "The twin-turbo sports sedan — consistently fast CPU speed under load."
    },
    {
      series: "C4A",
      category: "ARM Compute v4",
      arch: "Google Axion (ARM64)",
      ramPerVcpu: "2 / 4 / 8 GiB",
      maxScale: "72+ vCPU",
      disk: "Hyperdisk Balanced/Extreme",
      sud: "No (Use Flex/Res CUD)",
      cud: "Flex / Resource CUD",
      bestFor: "Cloud-native Linux/Docker microservices, media transcoding, best price/perf",
      layman: "Apple-Silicon-style efficiency for servers — more work per dollar on ARM64."
    },
    {
      series: "C4D",
      category: "AMD Compute v4",
      arch: "AMD EPYC Turin",
      ramPerVcpu: "~3.875 GiB",
      maxScale: "High core density",
      disk: "Hyperdisk",
      sud: "No (Use Flex/Res CUD)",
      cud: "Flex / Resource CUD",
      bestFor: "High-concurrency web, CPU AI inference, multi-threaded enterprise apps",
      layman: "Heavy-duty multi-lane highway for parallel x86 workloads."
    },
    {
      series: "M4",
      category: "Memory-Optimized v4",
      arch: "High-density Intel + Titanium",
      ramPerVcpu: "Ultra-high RAM ratio",
      maxScale: "248 GB - 6 TB RAM",
      disk: "Hyperdisk Extreme/Balanced",
      sud: "No",
      cud: "Resource CUD",
      bestFor: "Mid-to-large SAP HANA, Redis Enterprise, huge in-memory analytics",
      layman: "A warehouse full of ultra-fast workbench RAM for databases."
    },
    {
      series: "X4",
      category: "Ultra Memory v4",
      arch: "Enterprise scale-up",
      ramPerVcpu: "Massive RAM ratio",
      maxScale: "6 TB - 32 TB RAM",
      disk: "Hyperdisk Extreme",
      sud: "No",
      cud: "Resource CUD",
      bestFor: "Giant SAP HANA ERP & hyper-scale in-memory databases",
      layman: "A skyscraper of RAM when a database simply cannot be split across servers."
    },
    {
      series: "H4D",
      category: "HPC v4",
      arch: "AMD Turin + Cloud RDMA",
      ramPerVcpu: "High mem bandwidth",
      maxScale: "Multi-node RDMA cluster",
      disk: "Hyperdisk / Parallel FS",
      sud: "No",
      cud: "Resource CUD",
      bestFor: "Weather forecasting, CFD, crash simulation, genomics",
      layman: "Supercomputer nodes wired directly together so math talks in microseconds."
    },
    {
      series: "A4 / A4X",
      category: "AI GPU v4",
      arch: "NVIDIA Blackwell B200",
      maxScale: "8x B200 (180-192GB HBM3e each)",
      ramPerVcpu: "High GPU HBM + Host RAM",
      disk: "Hyperdisk ML",
      sud: "No",
      cud: "Resource CUD / Reservations",
      bestFor: "Frontier LLM training & ultra-high-throughput CUDA inference",
      layman: "A fleet of rocket engines for custom PyTorch & CUDA AI models."
    },
    {
      series: "TPU v4 / v5e / v6e / 7x",
      category: "AI ASIC (Not CPU VM)",
      arch: "Google Systolic MXU",
      ramPerVcpu: "32 - 192 GiB HBM/chip",
      maxScale: "Pods up to 4,096 - 9,216 chips",
      disk: "GCS Anywhere Cache / Hyperdisk",
      sud: "No",
      cud: "TPU CUD / Spot",
      bestFor: "JAX / PyTorch-XLA LLM training & cost-efficient Transformer serving",
      layman: "Custom matrix-math assembly lines built specifically for Transformers."
    }
  ],

  quiz: [
    {
      module: "01 — Serverless",
      level: "Noob",
      q: "When a GCP service like BigQuery or Cloud Run is called 'serverless', what does that actually mean?",
      options: [
        "It runs purely in the user's web browser without Google data centers.",
        "Physical servers still run it, but you don't provision/patch OSes, it auto-scales (often to 0), and idle compute costs $0.",
        "It is completely free regardless of how much traffic or data you process.",
        "It cannot connect to a VPC network or IAM permissions."
      ],
      answer: 1,
      explain: "Serverless means zero server management, automatic scaling (including scale-to-zero), and pay-per-use rather than paying for idle VMs."
    },
    {
      module: "01 — IAM & Networking",
      level: "Expert",
      q: "Unlike AWS VPCs (which are regional with single-AZ subnets), how is a GCP VPC scoped?",
      options: [
        "Zonal — every VPC is locked to one zone.",
        "Global VPC with regional subnets spanning all zones in that region.",
        "Project-locked per single VM.",
        "Multi-region only for BigQuery."
      ],
      answer: 1,
      explain: "In GCP, a VPC is global across all regions, while each subnet inside it is regional and spans all zones in that region."
    },
    {
      module: "02 — Compute Engine v4",
      level: "Intermediate",
      q: "You try to attach a legacy `pd-ssd` boot disk to a new `n4-standard-8` VM and GCP rejects it. Why?",
      options: [
        "N4 VMs only boot from Cloud Storage buckets.",
        "4-series VMs (N4, C4, C4A, M4, X4) require Hyperdisk (e.g., hyperdisk-balanced), not legacy Persistent Disk.",
        "N4 VMs are ephemeral and have no disks.",
        "pd-ssd only works on Windows Server."
      ],
      answer: 1,
      explain: "Google's Titanium-powered 4-series families use Hyperdisk, which decouples capacity, IOPS, and throughput."
    },
    {
      module: "02 — Compute Engine Pricing",
      level: "Expert",
      q: "You run an `n4-standard-8` VM 24/7 for a full month without any Commitment (CUD). Will you receive an automatic Sustained Use Discount (SUD)?",
      options: [
        "Yes — 30% automatic SUD applies to every GCP VM.",
        "No — automatic SUDs only apply to legacy families (N1, N2, N2D, C2); use Flexible or Resource CUDs for N4/C4.",
        "Yes, but only on Spot VMs.",
        "Only if you enable Titanium."
      ],
      answer: 1,
      explain: "SUDs do not apply to E2, C3, N4, C4, C4A, or C4D. Always use Compute Flexible CUDs or Resource CUDs for modern families."
    },
    {
      module: "02 — v4 Disambiguation",
      level: "Noob",
      q: "What is the key difference between a `C4` VM and a `Cloud TPU v4`?",
      options: [
        "C4 is an x86 CPU VM family for apps/DBs; TPU v4 is a custom Google AI ASIC programmed via JAX/PyTorch-XLA.",
        "TPU v4 runs Windows Server faster than C4.",
        "C4 is only for Cloud Storage.",
        "They are identical hardware."
      ],
      answer: 0,
      explain: "C4 is Compute Engine's 4th-gen Intel Xeon CPU family; TPU v4 is Google's custom systolic-array matrix chip for ML/AI."
    },
    {
      module: "03 — Cloud Storage",
      level: "Intermediate",
      q: "You put 10 TB of logs in GCS `Archive` class, and delete them 10 days later. What happens to your bill?",
      options: [
        "You only pay for 10 days of Archive storage.",
        "You trigger an early-deletion charge for the remaining 355 days of Archive's 365-day minimum duration.",
        "Archive is always free if deleted within 30 days.",
        "Google automatically refunds you."
      ],
      answer: 1,
      explain: "Nearline (30d), Coldline (90d), and Archive (365d) enforce minimum retention billing even if objects are deleted or overwritten early."
    },
    {
      module: "03 — Cloud Storage",
      level: "Expert",
      q: "Why should you enable Hierarchical Namespace (HNS) + Anywhere Cache on a GCS bucket used by 50 GPU training nodes?",
      options: [
        "HNS allows real atomic folder renames/high QPS, and Anywhere Cache places a fast local SSD read cache next to your GPUs.",
        "It converts GCS into a relational SQL database.",
        "It removes the need for IAM permissions.",
        "It makes internet egress free to all external users."
      ],
      answer: 0,
      explain: "HNS eliminates flat-namespace folder rename bottlenecks, while Anywhere Cache cuts latency and avoids repeated remote bucket reads."
    },
    {
      module: "04 — BigQuery",
      level: "Noob",
      q: "On BigQuery On-Demand pricing ($6.25/TiB), does running `SELECT * FROM big_table LIMIT 5` scan only 5 rows?",
      options: [
        "Yes, LIMIT 5 makes the query practically free.",
        "No! BigQuery still scans all columns of the table before taking 5 rows. Use Table Preview or select exact columns + partition filters.",
        "Only if the table is in Archive mode.",
        "LIMIT 5 only works in Legacy SQL."
      ],
      answer: 1,
      explain: "LIMIT restricts output display, NOT bytes scanned. Columnar Capacitor skips unrequested columns, so always avoid SELECT * and filter on partition columns."
    },
    {
      module: "04 — BigQuery Storage",
      level: "Expert",
      q: "When does switching a BigQuery dataset from Logical to Physical storage billing save money?",
      options: [
        "Never — Physical costs $0.04/GiB vs $0.023/GiB Logical.",
        "Whenever the table compresses better than ~2x (most JSON/event tables compress 4x-10x!), even after accounting for Time Travel bytes.",
        "Only for empty tables.",
        "Only when using BigQuery Omni on AWS."
      ],
      answer: 1,
      explain: "Physical billing charges ~2x per GiB compared to Logical, so any dataset with >2x compression (after including Time Travel bytes) saves 50-80%."
    },
    {
      module: "05 — Vertex AI",
      level: "Intermediate",
      q: "Your startup has 20,000 PDF chunks for a low-traffic internal RAG chatbot. Why might an expert avoid deploying dedicated Vertex AI Vector Search index nodes at first?",
      options: [
        "Vector Search doesn't support PDFs.",
        "Deployed Vector Search endpoints bill per node-hour 24/7 even at 0 queries; BigQuery VECTOR_SEARCH or Cloud SQL pgvector is far cheaper at small scale.",
        "Vector Search only works on TPU v4.",
        "Vector Search cannot store embeddings."
      ],
      answer: 1,
      explain: "Dedicated Vector Search serving nodes incur continuous hourly charges. Use BigQuery or pgvector for small prototypes, and Vector Search for millions+ vectors or high QPS."
    },
    {
      module: "05 — Vertex AI",
      level: "Expert",
      q: "How do you slash LLM costs by 50%+ when summarizing 500,000 support tickets overnight with Gemini?",
      options: [
        "Send 500,000 synchronous requests in a loop with Google Search Grounding turned on.",
        "Use Vertex AI Batch Prediction (~50% discount) + Context Caching if sharing a huge static rubric/prompt.",
        "Deploy an A4 B200 GPU cluster 24/7.",
        "Convert the text to Archive Cloud Storage."
      ],
      answer: 1,
      explain: "Async Batch Prediction cuts token rates ~50%, and Context Caching avoids re-paying full input token prices on repeated prefixes."
    },
    {
      module: "06 — Multi-Cloud",
      level: "Intermediate",
      q: "How does GCP Cloud Storage `Archive` differ operationally from AWS `S3 Glacier Deep Archive`?",
      options: [
        "GCP Archive requires a 24-hour restore request before reading.",
        "GCP Archive has millisecond first-byte retrieval via the same API, whereas Glacier Deep Archive requires 12-48 hours to restore.",
        "AWS Glacier Deep Archive has $0 early deletion penalty.",
        "They are identical in latency."
      ],
      answer: 1,
      explain: "All 4 GCS classes (Standard, Nearline, Coldline, Archive) offer instant millisecond first-byte access without async rehydration."
    }
  ]
};
