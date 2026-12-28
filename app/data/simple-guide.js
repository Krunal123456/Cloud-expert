// Plain-English, zero-jargon "Explain Like I'm 5" companion data for Cloud Sketch.
// Keeps every advanced technical card intact while giving beginners a friendly first step.
window.GCP_SIMPLE_GUIDE = {
  pillars: [
    {
      id: "compute",
      moduleId: "01-compute",
      sketchFilter: "Compute Engine",
      color: "compute",
      icon: "cpu",
      title: "Compute Engine",
      simpleName: "Rent a Computer",
      oneLiner: "Rent your own computer in Google's data center and turn it on or off anytime.",
      analogy: "Think of renting an apartment instead of buying a house. Pick the size you need, plug in storage, and only pay while it runs.",
      steps: [
        "Pick the computer size (small for a blog, big for heavy apps or AI).",
        "Attach a hard drive (Hyperdisk) to keep your files safe.",
        "Pay less by committing for a year or turning it off at night."
      ],
      watchOut: "Stopping a computer pauses the CPU bill, but its attached hard drive keeps charging every month until you delete it.",
      words: [
        ["VM (Virtual Machine)", "A software computer running inside Google's real servers."],
        ["Hyperdisk", "A fast plug-in hard drive where you pick speed and size separately."],
        ["CUD (Discount)", "Promise to use a server for 1–3 years and Google cuts the price up to 55%."],
        ["Spot VM", "Spare cheap computers (up to 91% off) Google can reclaim with 30 seconds warning."]
      ]
    },
    {
      id: "kubernetes",
      moduleId: "02-kubernetes",
      sketchFilter: "Kubernetes (GKE)",
      color: "kubernetes",
      icon: "box",
      title: "Kubernetes (GKE)",
      simpleName: "Auto-Run Your Apps",
      oneLiner: "Pack your app in tidy boxes and let Google automatically restart crashes and add copies during busy hours.",
      analogy: "Like a smart restaurant manager: if a waiter drops a tray or a dinner rush hits, the manager calls in backup automatically.",
      steps: [
        "Put your app inside a container (a box with everything it needs to run).",
        "Tell GKE how many copies you want alive right now.",
        "GKE watches health checks, restarts broken copies, and adds more when traffic spikes."
      ],
      watchOut: "Don't forget memory limits — if an app gobbles too much RAM, Kubernetes shuts it down and restarts it in a loop.",
      words: [
        ["Container / Pod", "A neat shipping box holding your app so it runs the same everywhere."],
        ["Autopilot", "Google manages the servers underneath — you only pay for your app boxes."],
        ["HPA (Auto-Scale)", "Automatically adds or removes app copies as user traffic goes up and down."],
        ["Health Check", "A quick ping asking 'Are you okay?' so broken copies get replaced fast."]
      ]
    },
    {
      id: "storage",
      moduleId: "03-storage",
      sketchFilter: "Cloud Storage",
      color: "storage",
      icon: "database",
      title: "Cloud Storage",
      simpleName: "Save Any File",
      oneLiner: "A bottomless cloud closet for photos, videos, backups, logs, and AI files — cheap, safe, and accessible anywhere.",
      analogy: "Like a self-storage unit with 4 shelves: your front desk (used daily), hallway closet (monthly), garage (yearly), and attic (rare backups).",
      steps: [
        "Create a bucket (basically a top-level folder with a unique name).",
        "Pick a shelf — or turn on Autoclass so Google moves old files to cheaper shelves automatically.",
        "Lock down who can open it so private files never leak to the public."
      ],
      watchOut: "Deleting a file too early from the cheap 'Archive' shelf triggers an early-deletion fee (you still pay for 365 days).",
      words: [
        ["Bucket / Object", "Your cloud folder (bucket) and any single file you drop inside it (object)."],
        ["Autoclass", "A smart helper that automatically moves untouched files to cheaper storage tiers."],
        ["Archive Class", "The cheapest attic shelf — great for 7-year backups, bad for files you edit weekly."],
        ["Signed URL", "A temporary pass letting one user download a private file directly."]
      ]
    },
    {
      id: "bigquery",
      moduleId: "04-bigquery",
      sketchFilter: "BigQuery",
      color: "bigquery",
      icon: "bar-chart",
      title: "BigQuery",
      simpleName: "Ask Huge Data Questions",
      oneLiner: "Load billions of rows and ask questions with SQL in seconds — with zero database servers to manage.",
      analogy: "Like a librarian who reads only the exact column you ask for instead of reading every page of every book in the library.",
      steps: [
        "Drop tables or spreadsheet-like data into BigQuery.",
        "Split data by date (partitioning) so old days get skipped automatically.",
        "Only select the exact columns you need — fewer bytes read means a much smaller bill."
      ],
      watchOut: "Writing SELECT * ... LIMIT 5 still scans ALL columns and ALL rows — LIMIT only shrinks what shows on screen, not your bill!",
      words: [
        ["Partitioning", "Filing data into neat daily folders so queries only open the days you ask about."],
        ["Clustering", "Sorting inside each folder (like alphabetical tabs) to skip even more data."],
        ["Capacitor", "BigQuery's clever column format that avoids reading unused columns."],
        ["Dry Run", "A free $0 price preview telling you how much data a query will read before running it."]
      ]
    },
    {
      id: "vertex",
      moduleId: "05-vertex",
      sketchFilter: "Vertex AI",
      color: "vertex",
      icon: "sparkles",
      title: "Vertex AI",
      simpleName: "Build With AI",
      oneLiner: "Google's AI workshop where you can chat with Gemini, search your own company docs, or train custom models privately.",
      analogy: "Like hiring a smart assistant who keeps your files locked in your office — and lets you hand them the right manual before answering.",
      steps: [
        "Pick a ready-made model (Gemini Flash for speed & low cost, Pro for hard thinking).",
        "Connect your own docs (RAG) so answers cite real facts instead of guessing.",
        "Use Batch API (50% off) for overnight work and turn off idle notebook machines."
      ],
      watchOut: "Don't rent 24/7 dedicated search servers for small doc sets (15K pages) — you'll pay ~$640/mo even when nobody searches!",
      words: [
        ["RAG", "Letting the AI look up your own documents before writing an answer."],
        ["Context Caching", "Saving a long PDF in AI memory so you don't pay to re-read it every question."],
        ["Batch API", "Submit non-urgent AI jobs to run overnight for about half the price."],
        ["Grounding", "Double-checking answers against live search or trusted company data."]
      ]
    }
  ],
  extras: [
    {
      id: "09-ai-stack",
      moduleId: "09-ai-stack",
      badge: "09",
      shortTag: "AI Basics",
      title: "Unified AI Stack",
      oneLiner: "Why Google puts chips, models (Gemini, Claude, open models), and apps under one roof.",
      analogy: "One kitchen where the stove, ingredients, and recipes are built to work together — without locking you into one brand.",
      tip: "Great when you want choice between Gemini, Anthropic Claude, and open-weight models in one secure place."
    },
    {
      id: "10-agents",
      moduleId: "10-agents",
      badge: "10",
      shortTag: "AI Helpers",
      title: "Gemini Enterprise & Agents",
      oneLiner: "AI helpers that don't just chat — they safely look up your files, respect permissions, and finish tasks for you.",
      analogy: "A teammate with their own ID badge: they can only open folders you're allowed to see, and can draft emails or pull reports.",
      tip: "Agents check your real access rules (ACLs) before answering, so private HR or finance docs stay private."
    },
    {
      id: "11-pricing",
      moduleId: "11-pricing",
      badge: "11",
      shortTag: "Costs",
      title: "Pricing & Saving Money",
      oneLiner: "Simple rules to estimate a monthly cloud bill before you build — and avoid surprise charges.",
      analogy: "Just like checking a utility plan: estimate usage first, lock in discounts for steady loads, and shut off lights in empty rooms.",
      tip: "Always run the free Pricing Calculator and dry-runs first; remember data leaving Google Cloud (egress) often costs extra."
    }
  ],
  picker: [
    {
      q: "I want to host a simple website or run custom software.",
      pick: "Compute Engine",
      id: "compute",
      kind: "playground",
      why: "Start with one rented cloud computer — simple, predictable, and full control."
    },
    {
      q: "My app gets sudden traffic spikes and must never go down.",
      pick: "Kubernetes (GKE)",
      id: "kubernetes",
      kind: "playground",
      why: "GKE auto-restarts crashes and launches extra app copies when lots of users arrive."
    },
    {
      q: "I need to store photos, videos, backups, or big files cheaply.",
      pick: "Cloud Storage",
      id: "storage",
      kind: "playground",
      why: "Unlimited space, built-in backups, and Autoclass lowers the price automatically."
    },
    {
      q: "I have millions of rows and want fast answers & charts.",
      pick: "BigQuery",
      id: "bigquery",
      kind: "playground",
      why: "Zero servers to babysit — ask SQL questions and get answers in seconds."
    },
    {
      q: "I want an AI chatbot that reads my docs and answers questions.",
      pick: "Vertex AI",
      id: "vertex",
      kind: "playground",
      why: "Connect Gemini to your private files safely with zero prompt training."
    }
  ],
  labIntros: {
    compute: {
      summary: "Pick a cloud computer and a hard drive below. Watch the monthly price change and trigger a real beginner mistake to see how Google catches it.",
      terms: [
        ["N4 / C4 / C4A", "Modern computer families (general, fast Intel, cheap ARM)."],
        ["Hyperdisk", "Plug-in hard drive where you control speed and size separately."],
        ["CUD", "1–3 year commitment discount (saves up to 55%)."],
        ["IAP", "A private locked door so you don't expose your server to the public internet."]
      ]
    },
    kubernetes: {
      summary: "Play restaurant manager for your app! Spike user traffic, break a copy, or run out of memory — watch Kubernetes fix itself.",
      terms: [
        ["Pod", "One running copy of your app inside a neat box."],
        ["HPA", "Auto-adds extra copies when traffic gets busy."],
        ["OOMKilled", "Your app used more memory than allowed, so Kubernetes restarted it."],
        ["Autopilot", "Google runs the computers for you — you just deploy your app."]
      ]
    },
    storage: {
      summary: "Choose a storage shelf for your files and pick a day to open or delete them. See how deleting too early from cold shelves creates surprise fees.",
      terms: [
        ["Autoclass", "Automatically shifts old unused files to cheaper shelves."],
        ["Early Deletion", "Fee charged if you delete a file before its minimum stay (30–365 days)."],
        ["HNS", "Makes folder renames instant (great for huge AI datasets)."],
        ["UBLA + PAP", "Safety locks that block accidental public sharing."]
      ]
    },
    bigquery: {
      summary: "Click the yellow grid to see how BigQuery reads data. Notice how grabbing only the columns and dates you need slashes a $62 query down to pennies!",
      terms: [
        ["SELECT * LIMIT 5", "Trap! LIMIT shrinks output, NOT how much data you pay to scan."],
        ["Partitioning", "Groups data by day so queries skip unrelated dates."],
        ["Dry Run", "Free $0 check showing bytes scanned before you run a query."],
        ["Physical Storage", "Pay for compressed size — cheaper when data squishes down >2×."]
      ]
    },
    vertex: {
      summary: "Design a private AI helper! Compare cheap smart search vs expensive 24/7 idle servers, and see how caching and overnight batches cut costs in half.",
      terms: [
        ["RAG / Vector Search", "Lets AI look up your own documents before answering."],
        ["Context Caching", "Remembers a big doc so you don't re-pay on every question."],
        ["Batch API", "Non-urgent overnight jobs for ~50% off."],
        ["Feature Store", "Keeps training data and live app data identical so accuracy stays high."]
      ]
    }
  }
};
