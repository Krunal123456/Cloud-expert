// Apples-to-apples GCP vs AWS vs Azure product mapping & plain-English comparison.
// Reflects current late-2026 naming (e.g., Microsoft Foundry, Entra ID, Bedrock AgentCore, Gemini Enterprise Agent Platform).
window.GCP_CLOUD_COMPARE = {
  updatedLabel: "Updated Dec 2026",
  categories: [
    { id: "compute", label: "Compute", icon: "cpu" },
    { id: "containers", label: "Kubernetes", icon: "box" },
    { id: "storage", label: "Storage", icon: "database" },
    { id: "data", label: "Data & DBs", icon: "bar-chart" },
    { id: "ai", label: "AI & Agents", icon: "sparkles" },
    { id: "security", label: "Network & Security", icon: "shield" }
  ],
  rows: [
    // --- Compute (5) ---
    {
      cat: "compute",
      job: "Rent a virtual computer",
      gcp: { name: "Compute Engine", sub: "N4, C4, M4, X4" },
      aws: { name: "Amazon EC2", sub: "M7i, C7i, R7i" },
      azure: { name: "Azure Virtual Machines", sub: "Dsv5, Esv5" },
      simpleDiff: "GCP lets you pick custom CPU/RAM sizes and updates host hardware without rebooting your server.",
      fullDiff: "GCP supports custom vCPU/RAM shapes and default zero-reboot Live Migration. AWS EC2 has the widest instance catalog; Azure VMs integrate tightly with Windows/AD Hybrid Benefit.",
      edge: "gcp"
    },
    {
      cat: "compute",
      job: "Fast low-cost ARM chips",
      gcp: { name: "Google Axion (C4A)", sub: "ARM Neoverse V2" },
      aws: { name: "AWS Graviton4", sub: "M8g, C8g, R8g" },
      azure: { name: "Azure Cobalt 100", sub: "Dpsv6, Epsv6" },
      simpleDiff: "All three build their own power-saving ARM chips to give you faster Linux apps for less money.",
      fullDiff: "All three custom ARM families cut cost-per-request vs x86 for Linux/Docker arm64 apps. Graviton has the longest ecosystem maturity; Axion C4A + Cobalt 100 target top price/perf.",
      edge: "tie"
    },
    {
      cat: "compute",
      job: "Plug-in hard drive (SSD)",
      gcp: { name: "Hyperdisk", sub: "Balanced, Extreme, ML" },
      aws: { name: "Amazon EBS", sub: "gp3, io2 Block Express" },
      azure: { name: "Azure Managed Disks", sub: "Premium SSD v2, Ultra" },
      simpleDiff: "All three let you dial disk size, speed, and throughput separately on modern SSD tiers.",
      fullDiff: "GCP v4 machines (N4/C4/C4A) require Hyperdisk instead of legacy pd-ssd. EBS gp3 offers low baseline $/GB (~$0.08/GB); Azure Premium SSD v2 similarly decouples IOPS & throughput.",
      edge: "tie"
    },
    {
      cat: "compute",
      job: "Run web apps with zero servers",
      gcp: { name: "Cloud Run", sub: "Scales to 0 · GPUs" },
      aws: { name: "AWS App Runner / Fargate", sub: "ECS Fargate" },
      azure: { name: "Azure Container Apps", sub: "KEDA · Dapr" },
      simpleDiff: "Drop in a container box and pay nothing when nobody visits — Cloud Run is the simplest to start with.",
      fullDiff: "Cloud Run handles HTTP/jobs/GPU bursts with fast cold starts and scale-to-zero. AWS splits serverless containers between App Runner (simple) and ECS Fargate; Azure Container Apps builds on KEDA/Dapr.",
      edge: "gcp"
    },
    {
      cat: "compute",
      job: "Run tiny event code snippets",
      gcp: { name: "Cloud Run functions", sub: "Formerly Cloud Functions" },
      aws: { name: "AWS Lambda", sub: "Event-driven FaaS" },
      azure: { name: "Azure Functions", sub: "Triggers & bindings" },
      simpleDiff: "AWS Lambda is the original leader with the most integrations; GCP merged Functions into Cloud Run.",
      fullDiff: "AWS Lambda leads on serverless ecosystem maturity and tiny cold-start event hooks. GCP unified Gen-2 Cloud Functions under Cloud Run functions; Azure Functions integrates natively with .NET & Logic Apps.",
      edge: "aws"
    },

    // --- Kubernetes & Containers (4) ---
    {
      cat: "containers",
      job: "Manage container fleets",
      gcp: { name: "GKE (Standard)", sub: "Google Kubernetes Engine" },
      aws: { name: "Amazon EKS", sub: "Elastic Kubernetes Service" },
      azure: { name: "Azure AKS", sub: "Azure Kubernetes Service" },
      simpleDiff: "Google invented Kubernetes, so GKE includes the smoothest upgrades, networking, and 1 free zonal control plane.",
      fullDiff: "GKE gives 1st Zonal OR Autopilot control plane free (~$73/mo saved) + Dataplane V2 (eBPF). EKS charges $0.10/hr per cluster; AKS offers free non-SLA tier or $0.10/hr Uptime SLA.",
      edge: "gcp"
    },
    {
      cat: "containers",
      job: "Hands-off serverless Kubernetes",
      gcp: { name: "GKE Autopilot", sub: "Pay per Pod · Full API" },
      aws: { name: "EKS Auto Mode / Fargate", sub: "Managed compute" },
      azure: { name: "AKS Automatic", sub: "Managed node pools" },
      simpleDiff: "You only manage your app boxes while the cloud handles every server underneath.",
      fullDiff: "GKE Autopilot bills strictly per Pod CPU/RAM request with full K8s API + CIS hardening + GPU support. EKS Fargate restricts DaemonSets/GPUs (use EKS Auto Mode for broader workloads).",
      edge: "gcp"
    },
    {
      cat: "containers",
      job: "Store container images",
      gcp: { name: "Artifact Registry", sub: "Docker, npm, PyPI, Maven" },
      aws: { name: "Amazon ECR", sub: "Elastic Container Registry" },
      azure: { name: "Azure Container Registry", sub: "ACR" },
      simpleDiff: "All three safely store your app boxes and scan them for security bugs before deploy.",
      fullDiff: "Artifact Registry combines containers + language packages (replaced Container Registry). ECR pairs with CodeArtifact for language packages; ACR supports geo-replication & cross-cloud artifact caching.",
      edge: "tie"
    },
    {
      cat: "containers",
      job: "Manage app traffic & security mesh",
      gcp: { name: "Cloud Service Mesh", sub: "Managed Istio / Envoy" },
      aws: { name: "AWS App Mesh / VPC Lattice", sub: "Service-to-service" },
      azure: { name: "AKS Istio Add-on", sub: "Open Service Mesh" },
      simpleDiff: "Connects microservices safely with automatic encryption and traffic rules.",
      fullDiff: "GCP offers managed Envoy/Istio via Cloud Service Mesh (plus Gateway API NEGs). AWS VPC Lattice simplifies cross-account VPC connectivity; AKS ships a managed Istio-based add-on.",
      edge: "tie"
    },

    // --- Storage (4) ---
    {
      cat: "storage",
      job: "Save any file (photos, backups, logs)",
      gcp: { name: "Cloud Storage (GCS)", sub: "Standard ~$0.020/GB" },
      aws: { name: "Amazon S3", sub: "Standard ~$0.023/GB" },
      azure: { name: "Azure Blob Storage", sub: "Hot ~$0.018–$0.024/GB" },
      simpleDiff: "Nearly identical unlimited closets — S3 is the industry standard name, GCS is great for AI & BigQuery.",
      fullDiff: "All three offer 11 9s durability with ~0.08–0.12/GB internet egress. GCS adds HNS for fast AI directory ops and uniform bucket naming; S3 has the largest third-party tool support.",
      edge: "tie"
    },
    {
      cat: "storage",
      job: "Cheapest long-term archive shelf",
      gcp: { name: "GCS Archive", sub: "365d · instant ms read" },
      aws: { name: "S3 Glacier Deep Archive", sub: "180d · 12–48h restore" },
      azure: { name: "Azure Archive Tier", sub: "180d · hours restore" },
      simpleDiff: "GCP Archive opens files in milliseconds; AWS and Azure cost slightly less per GB but take hours to wake up.",
      fullDiff: "GCS Archive (~$0.0012/GB, 365-day min) delivers millisecond first-byte latency (no thaw job). S3 Glacier Deep Archive & Azure Archive (~$0.00099/GB, 180-day min) require hours to rehydrate.",
      edge: "gcp"
    },
    {
      cat: "storage",
      job: "Auto-move old files to save money",
      gcp: { name: "GCS Autoclass", sub: "Zero read-tier fees" },
      aws: { name: "S3 Intelligent-Tiering", sub: "Per-object fee" },
      azure: { name: "Blob Lifecycle Rules", sub: "Smart Tier policies" },
      simpleDiff: "Turn it on and the cloud automatically shifts unused files onto cheaper shelves for you.",
      fullDiff: "Autoclass moves objects automatically across Standard/Nearline/Coldline/Archive with free retrieval promotions. S3 Intelligent-Tiering avoids retrieval fees via a small per-1K-object monitoring fee.",
      edge: "tie"
    },
    {
      cat: "storage",
      job: "Shared network folder (NFS/SMB)",
      gcp: { name: "Filestore", sub: "Managed NFS" },
      aws: { name: "Amazon EFS / FSx", sub: "NFS, Lustre, Windows" },
      azure: { name: "Azure Files / NetApp", sub: "SMB, NFS" },
      simpleDiff: "Lets many servers edit the exact same shared folder at the same time.",
      fullDiff: "Filestore delivers managed NFS (and Parallelstore for HPC AI). AWS FSx offers the widest specialized flavors (Lustre, ONTAP, Windows); Azure Files excels at enterprise Windows SMB shares.",
      edge: "aws"
    },

    // --- Data & Databases (6) ---
    {
      cat: "data",
      job: "Analyze huge tables (Data Warehouse)",
      gcp: { name: "BigQuery", sub: "100% serverless SQL" },
      aws: { name: "Amazon Redshift", sub: "RA3 / Serverless" },
      azure: { name: "Microsoft Fabric / Synapse", sub: "OneLake + Power BI" },
      simpleDiff: "BigQuery needs zero server setup and charges $0 when idle; watch out for SELECT * scans!",
      fullDiff: "BigQuery decouples Dremel compute & Colossus/Capacitor storage with zero idle cost (On-Demand or Editions slots) plus BQML. Redshift uses provisioned RA3 or Serverless RPUs; Fabric unifies OneLake & Power BI.",
      edge: "gcp"
    },
    {
      cat: "data",
      job: "Pass live messages between apps",
      gcp: { name: "Pub/Sub", sub: "Global · zero ops" },
      aws: { name: "Amazon SQS / SNS / Kinesis", sub: "Split queue & stream" },
      azure: { name: "Service Bus / Event Hubs", sub: "Queues + streaming" },
      simpleDiff: "GCP uses one simple global service (Pub/Sub); AWS and Azure split queues and live streams into separate tools.",
      fullDiff: "Pub/Sub unifies global messaging & streaming ingest with zero shard tuning. AWS separates SQS (queues), SNS (fanout), and Kinesis (ordered streams); Azure separates Service Bus & Event Hubs.",
      edge: "gcp"
    },
    {
      cat: "data",
      job: "Run big data pipelines (Spark/Beam)",
      gcp: { name: "Dataflow / Dataproc", sub: "Beam & Managed Spark" },
      aws: { name: "Amazon EMR / AWS Glue", sub: "Spark & Serverless ETL" },
      azure: { name: "Azure Databricks / Data Factory", sub: "Spark & ETL" },
      simpleDiff: "All three run Apache Spark to clean messy data — Databricks is also popular across all three clouds.",
      fullDiff: "GCP Dataflow runs unified batch+stream Apache Beam while Dataproc runs fast-boot Spark/Hadoop (Serverless Spark). AWS pairs EMR & Glue; Azure deeply integrates Databricks and Data Factory.",
      edge: "tie"
    },
    {
      cat: "data",
      job: "Classic app database (SQL)",
      gcp: { name: "Cloud SQL / AlloyDB", sub: "Postgres, MySQL, SQL Server" },
      aws: { name: "Amazon RDS / Aurora", sub: "Postgres, MySQL, etc." },
      azure: { name: "Azure SQL / Postgres Flex", sub: "Best SQL Server home" },
      simpleDiff: "Pick AlloyDB (GCP) or Aurora (AWS) for super-fast Postgres; Azure wins if you run Microsoft SQL Server.",
      fullDiff: "GCP AlloyDB & AWS Aurora are cloud-native high-throughput Postgres engines (Spanner adds global strong consistency). Azure SQL provides unmatched licensing & native SQL Server tooling.",
      edge: "tie"
    },
    {
      cat: "data",
      job: "Global super-fast NoSQL database",
      gcp: { name: "Firestore / Bigtable", sub: "Document & wide-column" },
      aws: { name: "Amazon DynamoDB", sub: "Single-digit ms KV" },
      azure: { name: "Azure Cosmos DB", sub: "Multi-model global" },
      simpleDiff: "Built for mobile apps, carts, and massive sensor feeds that need instant reads worldwide.",
      fullDiff: "DynamoDB sets the bar for predictable serverless KV/document scale. Firestore integrates seamlessly with Firebase/web apps (Bigtable for HBase/time-series); Cosmos DB supports multi-region active-active APIs.",
      edge: "aws"
    },
    {
      cat: "data",
      job: "Charts & business dashboards (BI)",
      gcp: { name: "Looker / Looker Studio", sub: "Semantic layer + free BI" },
      aws: { name: "Amazon QuickSight", sub: "Serverless BI" },
      azure: { name: "Power BI", sub: "Microsoft 365 native" },
      simpleDiff: "Power BI is unbeatable for Excel/Office teams; Looker Studio is free and super easy on top of BigQuery.",
      fullDiff: "Power BI leads enterprise adoption via Microsoft 365/Fabric pricing. Looker gives strong LookML semantic governance (and free Looker Studio); QuickSight offers low per-session serverless pricing.",
      edge: "azure"
    },

    // --- AI & Agents (5) ---
    {
      cat: "ai",
      job: "All-in-one AI & model platform",
      gcp: { name: "Vertex AI (Gemini platform)", sub: "Gemini, Claude, open models" },
      aws: { name: "Amazon Bedrock", sub: "Claude, GPT, Nova, Llama" },
      azure: { name: "Microsoft Foundry", sub: "Formerly Azure AI Foundry" },
      simpleDiff: "All three now let you call top models (including Claude & GPT). Pick the cloud where your data already lives!",
      fullDiff: "As of late 2026, Azure AI Foundry is renamed Microsoft Foundry and Vertex AI sits under Gemini Enterprise Agent Platform. Claude & GPT families are reachable across all three; pick by data gravity, identity & governance.",
      edge: "tie"
    },
    {
      cat: "ai",
      job: "Build & run AI agents (helpers)",
      gcp: { name: "Vertex AI Agent Engine", sub: "Gemini Enterprise + ADK" },
      aws: { name: "Bedrock AgentCore", sub: "Composable agent runtime" },
      azure: { name: "Foundry Agent Service", sub: "Copilot Studio & M365" },
      simpleDiff: "Safe hosting for AI helpers that can look up company files, use tools, and finish real tasks.",
      fullDiff: "GCP pairs Agent Engine with ADK, MCP, and A2A inside Gemini Enterprise. AWS Bedrock AgentCore provides Runtime, Gateway, Memory & Observability; Azure's Foundry Agent Service integrates with Entra ID & M365.",
      edge: "tie"
    },
    {
      cat: "ai",
      job: "Search your own docs with AI (RAG)",
      gcp: { name: "Vertex AI Search / Vector", sub: "Or BigQuery VECTOR_SEARCH" },
      aws: { name: "Bedrock Knowledge Bases", sub: "OpenSearch / S3 Vectors" },
      azure: { name: "Azure AI Search", sub: "Hybrid vector + keyword" },
      simpleDiff: "Lets an AI chatbot look up answers inside your private PDFs and give real citations.",
      fullDiff: "Vertex AI Search gives turnkey ACL-aware grounding (and BigQuery VECTOR_SEARCH avoids 24/7 idle nodes for small corpora). Bedrock Knowledge Bases wires cleanly to S3; Azure AI Search is strong for hybrid semantic search.",
      edge: "tie"
    },
    {
      cat: "ai",
      job: "Train custom ML models (MLOps)",
      gcp: { name: "Vertex AI Training & Pipelines", sub: "Feature Store + Registry" },
      aws: { name: "Amazon SageMaker AI", sub: "Full ML studio & pipelines" },
      azure: { name: "Azure Machine Learning", sub: "Managed training & MLOps" },
      simpleDiff: "GCP keeps GenAI and custom ML inside one unified roof; AWS splits them into Bedrock and SageMaker.",
      fullDiff: "Vertex AI unifies GenAI, Feature Store, Pipelines, Registry & Spot GPU/TPU training in one console/IAM boundary. AWS separates Bedrock (foundation models) from SageMaker AI; Azure separates Foundry and Azure ML.",
      edge: "gcp"
    },
    {
      cat: "ai",
      job: "Custom AI chips (non-NVIDIA)",
      gcp: { name: "Cloud TPUs", sub: "v5e, Trillium, Ironwood" },
      aws: { name: "Trainium & Inferentia", sub: "Annapurna Labs ASICs" },
      azure: { name: "Azure Maia", sub: "Custom AI accelerator" },
      simpleDiff: "Google has built TPUs for over a decade — widely used for training massive AI models fast and cheaply.",
      fullDiff: "All three pair NVIDIA Blackwell GPUs with custom ASICs. Google Cloud TPUs (v5e, v6e/Trillium, Ironwood) offer mature JAX/PyTorch-XLA Pod scaling; AWS Trainium2/Inferentia2 targets EC2/Bedrock cost efficiency.",
      edge: "gcp"
    },

    // --- Networking, Security & Cost (6) ---
    {
      cat: "security",
      job: "Private cloud network",
      gcp: { name: "Google Cloud VPC", sub: "Global by default" },
      aws: { name: "Amazon VPC", sub: "Regional (peer to link)" },
      azure: { name: "Azure VNet", sub: "Regional (peer to link)" },
      simpleDiff: "GCP gives you one global private network automatically; AWS and Azure make you connect regions yourself.",
      fullDiff: "GCP VPCs are global resources with regional subnets — instances talk privately across continents without peering. AWS VPC and Azure VNet are regional and use Transit Gateway / Virtual WAN for global meshing.",
      edge: "gcp"
    },
    {
      cat: "security",
      job: "Traffic splitter (Load Balancer)",
      gcp: { name: "Cloud Load Balancing", sub: "Global single Anycast IP" },
      aws: { name: "AWS ELB (ALB / NLB)", sub: "Regional (+ Global Accel)" },
      azure: { name: "App Gateway / Front Door", sub: "Regional + global" },
      simpleDiff: "One single global IP address on GCP sends every user to the nearest healthy server automatically.",
      fullDiff: "GCP Global External App LB serves worldwide traffic from one Anycast IP with instant failover. AWS splits ALB/NLB (regional) + Global Accelerator; Azure pairs App Gateway (regional) with Front Door (global).",
      edge: "gcp"
    },
    {
      cat: "security",
      job: "User logins & permissions",
      gcp: { name: "Cloud IAM", sub: "+ Cloud Identity / WIF" },
      aws: { name: "AWS IAM", sub: "+ IAM Identity Center" },
      azure: { name: "Microsoft Entra ID", sub: "Formerly Azure AD + RBAC" },
      simpleDiff: "Controls who can open what — Azure's Entra ID wins for companies already using Microsoft 365.",
      fullDiff: "AWS IAM uses account-scoped JSON policies + Identity Center SSO. Microsoft Entra ID dominates workforce SSO/Conditional Access across clouds. GCP IAM attaches roles cleanly across Org → Folder → Project hierarchy.",
      edge: "azure"
    },
    {
      cat: "security",
      job: "Store passwords & API keys",
      gcp: { name: "Secret Manager", sub: "Versioned & audited" },
      aws: { name: "AWS Secrets Manager", sub: "+ Parameter Store" },
      azure: { name: "Azure Key Vault", sub: "Secrets, keys, certs" },
      simpleDiff: "A locked digital safe so you never paste passwords or keys inside code files.",
      fullDiff: "All three support automatic rotation, KMS encryption & IAM auditing. GCP Secret Manager gives simple pay-per-version pricing; Azure Key Vault bundles keys, secrets & TLS certificates in one service.",
      edge: "tie"
    },
    {
      cat: "security",
      job: "Block hackers & attack spikes",
      gcp: { name: "Cloud Armor", sub: "Global WAF & DDoS" },
      aws: { name: "AWS WAF & Shield", sub: "Edge protection" },
      azure: { name: "Azure WAF & DDoS Prot.", sub: "Front Door / App GW" },
      simpleDiff: "Acts like a bouncer filtering out bad bots and traffic floods before they hit your app.",
      fullDiff: "Cloud Armor sits directly on GCP's global Anycast load balancer (reCAPTCHA & adaptive rate limits). AWS pairs WAF + Shield with CloudFront/ALB; Azure integrates WAF + DDoS Protection with Front Door.",
      edge: "tie"
    },
    {
      cat: "security",
      job: "Estimate monthly bill before building",
      gcp: { name: "GCP Pricing Calculator", sub: "Free web tool + Billing" },
      aws: { name: "AWS Pricing Calculator", sub: "Cost Explorer / Budgets" },
      azure: { name: "Azure Pricing Calculator", sub: "Cost Management" },
      simpleDiff: "Always check the free calculator first so you never get surprised by a big monthly invoice.",
      fullDiff: "GCP also adds dry-run pricing for BigQuery ($0) and Recommender rightsizing hints. AWS offers Cost Explorer + Compute Optimizer; Azure offers Cost Management + Advisor reservations.",
      edge: "tie"
    }
  ],
  whenToPick: [
    {
      cloud: "Google Cloud (GCP)",
      badge: "blue",
      bestFor: "Best when you want simple Kubernetes (GKE), zero-ops big data (BigQuery), global VPC networking, or unified Gemini + TPU AI stacks."
    },
    {
      cloud: "Amazon Web Services (AWS)",
      badge: "yellow",
      bestFor: "Best when you need the widest niche service catalog, deepest third-party tool support, Lambda serverless maturity, or already live on S3."
    },
    {
      cloud: "Microsoft Azure",
      badge: "indigo",
      bestFor: "Best when your company already runs Microsoft 365, Windows Server, SQL Server, Power BI, or Microsoft Entra ID workforce login."
    }
  ]
};
