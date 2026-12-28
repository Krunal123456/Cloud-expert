(() => {
  const DEFAULT_HELPERS = {
    escapeHtml: (s) =>
      String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;"),
    copyToClipboard: async (text, btn) => {
      try {
        await navigator.clipboard.writeText(text);
        const orig = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => (btn.textContent = orig), 1300);
      } catch {
        // fallback ignored
      }
    }
  };

  function pgIcon(name, size = 14) {
    return window.GCP_ICONS && typeof window.GCP_ICONS.svg === "function" ? window.GCP_ICONS.svg(name, size) : "";
  }

  function bindCopyButtons(root, copyFn) {
    root.querySelectorAll(".copy-btn[data-copy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const codeEl = document.getElementById(btn.dataset.copy);
        if (codeEl) copyFn(codeEl.textContent, btn);
      });
    });
  }

  // =========================================================================
  // 1. COMPUTE ENGINE INTERACTIVE LAB
  // =========================================================================
  const gceState = {
    family: "N4",
    vcpus: 8,
    os: "debian-12",
    diskType: "hyperdisk-balanced",
    diskGb: 50,
    diskIops: 6000,
    diskMbps: 300,
    networkMode: "private-iap", // private-iap | public-ssh
    pricingMode: "flex-cud", // on-demand | terminated | schedule | sud | flex-cud | res-cud | spot
    titanium: true,
    autoDelete: true,
    simLog: "Click 'Simulate Host Patch' or 'Simulate Spot Preemption' to test live GCE behavior."
  };

  const GCE_FAMILIES = {
    E2: { label: "E2 (Gen 2 Budget)", ratePerVcpu: 0.033, isV4: false, isArm: false, requiresHyperdisk: false, hasSud: false, canLiveMigrate: true, titanium: false, ramMult: 4, note: "Budget Gen-2 x86 family; uses legacy Persistent Disk (pd-*)." },
    N4: { label: "N4 (General Purpose v4)", ratePerVcpu: 0.0475, isV4: true, isArm: false, requiresHyperdisk: true, hasSud: false, canLiveMigrate: true, titanium: true, ramMult: 4, note: "5th-Gen Intel Xeon + Titanium offload + Custom RAM + Hyperdisk." },
    C4: { label: "C4 (Compute-Opt v4 Intel)", ratePerVcpu: 0.0495, isV4: true, isArm: false, requiresHyperdisk: true, hasSud: false, canLiveMigrate: true, titanium: true, ramMult: 3.75, note: "Ultra-consistent Intel Emerald Rapids speed, up to 192 vCPU / 400G C4N." },
    C4A: { label: "C4A (Axion ARM64 v4)", ratePerVcpu: 0.0385, isV4: true, isArm: true, requiresHyperdisk: true, hasSud: false, canLiveMigrate: true, titanium: true, ramMult: 4, note: "Custom Google Axion Arm64 Neoverse V2 — best price-performance for Linux/Docker arm64." },
    C4D: { label: "C4D (AMD Turin v4)", ratePerVcpu: 0.046, isV4: true, isArm: false, requiresHyperdisk: true, hasSud: false, canLiveMigrate: true, titanium: true, ramMult: 3.875, note: "5th-Gen AMD EPYC Turin — high core density & CPU ML inference." },
    M4: { label: "M4 (Memory-Opt v4: 248G–6TB)", ratePerVcpu: 0.095, isV4: true, isArm: false, requiresHyperdisk: true, hasSud: false, canLiveMigrate: true, titanium: true, ramMult: 16, note: "High-RAM density for Redis Enterprise & mid-to-large SAP HANA." },
    X4: { label: "X4 (Ultra Memory v4: 6TB–32TB)", ratePerVcpu: 0.145, isV4: true, isArm: false, requiresHyperdisk: true, hasSud: false, canLiveMigrate: true, titanium: true, ramMult: 32, note: "Up to 1,920 vCPUs & 32 TB RAM for hyper-scale un-shardable SAP HANA." },
    H4D: { label: "H4D (HPC v4 + Cloud RDMA)", ratePerVcpu: 0.062, isV4: true, isArm: false, requiresHyperdisk: true, hasSud: false, canLiveMigrate: false, titanium: true, ramMult: 4, note: "AMD Turin + ~200G Cloud RDMA for MPI weather, CFD & genomics." },
    A4: { label: "A4 (AI GPU v4: 8x NVIDIA B200)", ratePerVcpu: 0.65, isV4: true, isArm: false, requiresHyperdisk: true, hasSud: false, canLiveMigrate: false, titanium: true, ramMult: 12, note: "8x Blackwell B200 (NVLink 5 + Hyperdisk ML) for frontier CUDA training." },
    "TPU-v4": { label: "Cloud TPU v4 / v6e (AI ASIC)", ratePerVcpu: 0.42, isV4: false, isArm: false, requiresHyperdisk: false, hasSud: false, canLiveMigrate: false, titanium: false, ramMult: 4, note: "Custom systolic-array AI ASIC (Pods up to 4,096–9,216 chips) for JAX/PyTorch-XLA." }
  };

  function renderComputeLab(container, { escapeHtml, copyToClipboard }) {
    const fam = GCE_FAMILIES[gceState.family] || GCE_FAMILIES.N4;
    const isLegacyPd = gceState.diskType === "pd-ssd";
    const isLocalSsd = gceState.diskType === "local-ssd";
    const isHyperdisk = gceState.diskType.startsWith("hyperdisk-");

    // Validation & Trap detection
    const errors = [];
    const warnings = [];
    if (fam.requiresHyperdisk && isLegacyPd) {
      errors.push(`GCP API REJECTS pd-ssd on ${gceState.family}: 4-series families require Hyperdisk (e.g. hyperdisk-balanced), NOT legacy Persistent Disk!`);
    }
    if (!fam.requiresHyperdisk && gceState.family === "E2" && isHyperdisk) {
      errors.push("E2 (Gen 2) does not support Hyperdisk — switch to N4/C4/C4A or select pd-ssd.");
    }
    if (fam.isArm && gceState.os !== "debian-12-arm64") {
      errors.push("ARM64 Boot Error: C4A (Axion) requires linux/arm64 images like debian-12-arm64, not x86 debian-12!");
    }
    if (!fam.isArm && gceState.os === "debian-12-arm64") {
      errors.push(`Architecture Mismatch: debian-12-arm64 cannot boot on x86 ${gceState.family}. Pick debian-12.`);
    }
    if (gceState.family === "TPU-v4") {
      warnings.push("Cloud TPU v4 is an AI ASIC (JAX / PyTorch-XLA), NOT a general CPU VM for Linux/Postgres/Docker!");
    }
    if (gceState.pricingMode === "sud" && !fam.hasSud) {
      warnings.push(`0% SUD Trap! ${gceState.family} receives NO automatic Sustained Use Discounts (SUDs only apply to legacy N1/N2/N2D/C2). Use Flex/Resource CUDs!`);
    }
    if (isLocalSsd && (gceState.pricingMode === "terminated" || gceState.pricingMode === "spot" || gceState.pricingMode === "schedule")) {
      warnings.push("DATA LOSS ALERT: Local SSD is ephemeral NVMe — stopping or Spot-preempting this VM WIPES all Local SSD data permanently!");
    }
    if (gceState.networkMode === "public-ssh") {
      warnings.push("Security & Cost Risk: Exposed public IP + open Port 22 invites brute-force attacks and charges static IP fees. Use --no-address + IAP + Cloud NAT!");
    }
    if (!gceState.autoDelete && !isLocalSsd) {
      warnings.push("Orphan Disk Trap: auto-delete=no leaves Hyperdisk/PD billing every month even after deleting the VM!");
    }

    // Cost computation
    const hrs =
      gceState.pricingMode === "terminated"
        ? 0
        : gceState.pricingMode === "schedule"
        ? 242 // 11h * 22 weekdays
        : 730;
    const mult =
      gceState.pricingMode === "flex-cud"
        ? 0.72
        : gceState.pricingMode === "res-cud"
        ? 0.55
        : gceState.pricingMode === "spot"
        ? 0.25
        : 1.0;

    const computeCost = gceState.vcpus * fam.ratePerVcpu * hrs * mult;
    const diskRate = isHyperdisk ? 0.08 : isLocalSsd ? 0.08 : 0.17;
    const iopsCost = isHyperdisk ? Math.max(0, gceState.diskIops - 3000) * 0.005 + Math.max(0, gceState.diskMbps - 140) * 0.04 : 0;
    const diskCost = (isLocalSsd && gceState.pricingMode === "terminated" ? 0 : gceState.diskGb * diskRate + iopsCost);
    const ipCost = gceState.networkMode === "public-ssh" ? 7.3 : 0;
    const totalCost = computeCost + diskCost + ipCost;
    const cpuEfficiency = fam.titanium && gceState.titanium ? "99% app CPU (Titanium offloads net/disk)" : "84% app CPU (~16% hypervisor I/O tax)";

    const machineFlag =
      gceState.family === "TPU-v4"
        ? "--accelerator-type=v4-8"
        : `--machine-type=${gceState.family.toLowerCase()}-standard-${gceState.vcpus}`;
    const cli =
      gceState.family === "TPU-v4"
        ? `gcloud compute tpus tpu-vm create lab-tpu-v4 \\\n  --zone=us-central2-b \\\n  ${machineFlag} \\\n  --version=tpu-ubuntu2204-base${gceState.pricingMode === "spot" ? " \\\n  --spot" : ""}`
        : `gcloud compute instances create gce-node-1 \\\n  --zone=us-central1-a \\\n  ${machineFlag} \\\n  ${
            isLocalSsd
              ? "--local-ssd=interface=NVME"
              : `--create-disk=auto-delete=${gceState.autoDelete ? "yes" : "no"},boot=yes,type=${gceState.diskType},size=${gceState.diskGb},image-family=${gceState.os},image-project=debian-cloud${
                  isHyperdisk ? `,provisioned-iops=${gceState.diskIops},provisioned-throughput=${gceState.diskMbps}` : ""
                }`
          } \\\n  ${gceState.networkMode === "private-iap" ? "--no-address \\\n  --shielded-secure-boot" : "--tags=allow-ssh"} \\\n  ${
            gceState.pricingMode === "spot" ? "--provisioning-model=SPOT --instance-termination-action=DELETE" : `--maintenance-policy=${fam.canLiveMigrate ? "MIGRATE" : "TERMINATE"}`
          }`;

    container.innerHTML = `
      <div class="pg-presets">
        <span class="pg-preset-label">Quick Scenarios:</span>
        <button class="btn-ghost pg-preset" data-p="prod-n4">${pgIcon("shield", 14)}<span>Safe Prod N4 + IAP</span></button>
        <button class="btn-ghost pg-preset" data-p="trap-pds">${pgIcon("alert-triangle", 14)}<span>Trigger pd-ssd on N4 Trap</span></button>
        <button class="btn-ghost pg-preset" data-p="c4a-spot">${pgIcon("cpu", 14)}<span>Axion C4A ARM64 Spot</span></button>
        <button class="btn-ghost pg-preset" data-p="sap-x4">${pgIcon("database", 14)}<span>SAP HANA X4 + Extreme</span></button>
      </div>

      <div class="pg-grid">
        <div class="card">
          <h3 style="margin-top:0;">1. Configure Compute Engine VM</h3>
          <div class="control-grid">
            <div class="field">
              <label for="pgGceFam">Machine Family / Silicon</label>
              <select id="pgGceFam">
                ${Object.entries(GCE_FAMILIES)
                  .map(([k, v]) => `<option value="${k}" ${gceState.family === k ? "selected" : ""}>${escapeHtml(v.label)}</option>`)
                  .join("")}
              </select>
            </div>
            <div class="field">
              <label for="pgGceVcpu">vCPUs (${gceState.vcpus} vCPU · ${Math.round(gceState.vcpus * fam.ramMult)} GiB RAM)</label>
              <select id="pgGceVcpu">
                ${[2, 4, 8, 16, 32, 64].map((n) => `<option value="${n}" ${gceState.vcpus === n ? "selected" : ""}>${n} vCPUs</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label for="pgGceOs">Boot OS Image Family</label>
              <select id="pgGceOs">
                <option value="debian-12" ${gceState.os === "debian-12" ? "selected" : ""}>debian-12 (x86_64)</option>
                <option value="debian-12-arm64" ${gceState.os === "debian-12-arm64" ? "selected" : ""}>debian-12-arm64 (Axion ARM64)</option>
              </select>
            </div>
            <div class="field">
              <label for="pgGceDisk">Attached Disk Type</label>
              <select id="pgGceDisk">
                <option value="hyperdisk-balanced" ${gceState.diskType === "hyperdisk-balanced" ? "selected" : ""}>Hyperdisk Balanced (v4 Default)</option>
                <option value="hyperdisk-extreme" ${gceState.diskType === "hyperdisk-extreme" ? "selected" : ""}>Hyperdisk Extreme (SAP/DB IOPS)</option>
                <option value="hyperdisk-throughput" ${gceState.diskType === "hyperdisk-throughput" ? "selected" : ""}>Hyperdisk Throughput (Kafka/Logs)</option>
                <option value="hyperdisk-ml" ${gceState.diskType === "hyperdisk-ml" ? "selected" : ""}>Hyperdisk ML (Read-Only AI Weights)</option>
                <option value="pd-ssd" ${gceState.diskType === "pd-ssd" ? "selected" : ""}>Legacy pd-ssd (Gen 1–3 Only)</option>
                <option value="local-ssd" ${gceState.diskType === "local-ssd" ? "selected" : ""}>Local SSD (Ephemeral NVMe)</option>
              </select>
            </div>
            <div class="field">
              <label for="pgGceGb">Disk Size: <strong>${gceState.diskGb} GB</strong></label>
              <input id="pgGceGb" type="range" min="30" max="2000" step="10" value="${gceState.diskGb}" />
            </div>
            <div class="field">
              <label for="pgGceIops">${isHyperdisk ? `Hyperdisk IOPS (Independent!): <strong>${gceState.diskIops.toLocaleString()}</strong>` : "IOPS (Tied to GB on Legacy PD)"}</label>
              <input id="pgGceIops" type="range" min="3000" max="50000" step="1000" value="${gceState.diskIops}" ${isHyperdisk ? "" : "disabled"} />
            </div>
            <div class="field">
              <label for="pgGceMbps">${isHyperdisk ? `Hyperdisk Throughput: <strong>${gceState.diskMbps} MB/s</strong>` : "Throughput (Auto-scaled by GB)"}</label>
              <input id="pgGceMbps" type="range" min="140" max="2400" step="20" value="${gceState.diskMbps}" ${isHyperdisk ? "" : "disabled"} />
            </div>
            <div class="field">
              <label for="pgGceNet">Networking &amp; SSH Access</label>
              <select id="pgGceNet">
                <option value="private-iap" ${gceState.networkMode === "private-iap" ? "selected" : ""}>--no-address + IAP Tunnel + Cloud NAT</option>
                <option value="public-ssh" ${gceState.networkMode === "public-ssh" ? "selected" : ""}>Static Public IP + Port 22 Open</option>
              </select>
            </div>
            <div class="field">
              <label for="pgGcePrice">Billing / Discount Lever</label>
              <select id="pgGcePrice">
                <option value="on-demand" ${gceState.pricingMode === "on-demand" ? "selected" : ""}>On-Demand 24/7</option>
                <option value="sud" ${gceState.pricingMode === "sud" ? "selected" : ""}>Expect Automatic SUD (Legacy only!)</option>
                <option value="flex-cud" ${gceState.pricingMode === "flex-cud" ? "selected" : ""}>1-Yr Compute Flexible CUD (~28% off)</option>
                <option value="res-cud" ${gceState.pricingMode === "res-cud" ? "selected" : ""}>3-Yr Resource CUD (~45–55% off)</option>
                <option value="schedule" ${gceState.pricingMode === "schedule" ? "selected" : ""}>Instance Schedule (Weekdays 11h/d)</option>
                <option value="spot" ${gceState.pricingMode === "spot" ? "selected" : ""}>Spot VM (60–91% off, 30s notice)</option>
                <option value="terminated" ${gceState.pricingMode === "terminated" ? "selected" : ""}>Stopped (TERMINATED)</option>
              </select>
            </div>
          </div>

          <div class="pg-toggles">
            <label><input type="checkbox" id="pgGceAutoDel" ${gceState.autoDelete ? "checked" : ""} /> Disk <code>auto-delete=yes</code></label>
          </div>

          <div class="pg-actions">
            <button class="btn-primary" type="button" id="simGceMigrate">${pgIcon("play", 14)}<span>Simulate Host Patch (Live Migration)</span></button>
            <button class="btn-ghost" type="button" id="simGcePreempt">${pgIcon("alert-triangle", 14)}<span>Simulate Spot Preemption (30s)</span></button>
          </div>
        </div>

        <div class="card">
          <h3 style="margin-top:0;">2. Live GCE Telemetry &amp; Validation</h3>
          <p style="font-size:0.86rem;color:var(--muted);margin-top:0;">${escapeHtml(fam.note)}</p>

          <div class="pg-stats">
            <div class="pg-stat"><span>Monthly Total</span><strong>$${totalCost.toFixed(2)}/mo</strong></div>
            <div class="pg-stat"><span>Compute (${hrs}h)</span><strong>$${computeCost.toFixed(2)}</strong></div>
            <div class="pg-stat"><span>Disk + Static IP</span><strong>$${(diskCost + ipCost).toFixed(2)}</strong></div>
            <div class="pg-stat"><span>CPU Efficiency</span><strong>${fam.titanium ? "Titanium ~99%" : "Legacy ~84%"}</strong></div>
          </div>

          <div class="alert ${errors.length ? "caution" : warnings.length ? "warning" : "tip"}">
            ${
              errors.length
                ? `<strong>${pgIcon("alert-triangle", 14)} Deployment Blocked:</strong><br/>${errors.map(escapeHtml).join("<br/>")}`
                : warnings.length
                ? `<strong>${pgIcon("alert-triangle", 14)} Architecture / Cost Trap Detected:</strong><br/>${warnings.map(escapeHtml).join("<br/>")}`
                : `<strong>${pgIcon("check", 14)} Production Best Practice:</strong> ${escapeHtml(cpuEfficiency)}. Zero public IPs, Hyperdisk decoupled, optimal discount applied!`
            }
          </div>

          <div class="pg-sim-log">${escapeHtml(gceState.simLog)}</div>

          <h4 style="margin:14px 0 6px;">Generated <code>gcloud compute</code> Command</h4>
          <div class="code-wrap">
            <button class="copy-btn" type="button" data-copy="pgGceCli">Copy</button>
            <pre><code id="pgGceCli">${escapeHtml(cli)}</code></pre>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll(".pg-preset").forEach((b) => {
      b.addEventListener("click", () => {
        const p = b.dataset.p;
        if (p === "prod-n4") Object.assign(gceState, { family: "N4", vcpus: 8, os: "debian-12", diskType: "hyperdisk-balanced", diskGb: 50, diskIops: 6000, diskMbps: 300, networkMode: "private-iap", pricingMode: "flex-cud", autoDelete: true });
        else if (p === "trap-pds") Object.assign(gceState, { family: "N4", vcpus: 8, os: "debian-12", diskType: "pd-ssd", networkMode: "public-ssh", pricingMode: "sud", autoDelete: false });
        else if (p === "c4a-spot") Object.assign(gceState, { family: "C4A", vcpus: 4, os: "debian-12-arm64", diskType: "hyperdisk-balanced", diskGb: 30, diskIops: 3000, diskMbps: 140, networkMode: "private-iap", pricingMode: "spot", autoDelete: true });
        else if (p === "sap-x4") Object.assign(gceState, { family: "X4", vcpus: 64, os: "debian-12", diskType: "hyperdisk-extreme", diskGb: 1000, diskIops: 50000, diskMbps: 2000, networkMode: "private-iap", pricingMode: "res-cud", autoDelete: true });
        renderComputeLab(container, { escapeHtml, copyToClipboard });
      });
    });

    const bind = (id, key, isNum = false, isBool = false) => {
      const el = document.getElementById(id);
      const evt = el.type === "range" ? "input" : "change";
      el.addEventListener(evt, () => {
        gceState[key] = isBool ? el.checked : isNum ? Number(el.value) : el.value;
        renderComputeLab(container, { escapeHtml, copyToClipboard });
      });
    };
    bind("pgGceFam", "family");
    bind("pgGceVcpu", "vcpus", true);
    bind("pgGceOs", "os");
    bind("pgGceDisk", "diskType");
    bind("pgGceGb", "diskGb", true);
    bind("pgGceIops", "diskIops", true);
    bind("pgGceMbps", "diskMbps", true);
    bind("pgGceNet", "networkMode");
    bind("pgGcePrice", "pricingMode");
    bind("pgGceAutoDel", "autoDelete", false, true);

    document.getElementById("simGceMigrate").addEventListener("click", () => {
      if (gceState.pricingMode === "spot" || !fam.canLiveMigrate) {
        gceState.simLog = `[WARN] Host Maintenance on ${gceState.family} (${gceState.pricingMode}): Cannot live-migrate GPU/TPU/HPC/Spot VMs — VM restarts instead!${isLocalSsd ? " Local SSD data WIPED!" : ""}`;
      } else {
        gceState.simLog = `[OK] Live Migration Complete: KVM froze & streamed live RAM of ${gceState.family} over Jupiter to a healthy host in ~12ms — ZERO reboot downtime!`;
      }
      renderComputeLab(container, { escapeHtml, copyToClipboard });
    });

    document.getElementById("simGcePreempt").addEventListener("click", () => {
      if (gceState.pricingMode !== "spot") {
        gceState.simLog = `[INFO] Current VM is On-Demand/CUD (not Spot), so Google will NOT preempt it for spare capacity.`;
      } else {
        gceState.simLog = `[EVENT] 30-Second Spot Preemption Triggered! Shutdown script drained HTTP requests & saved state.${isLocalSsd ? " [FAIL] Local SSD wiped permanently!" : " [OK] Hyperdisk survived safely!"}`;
      }
      renderComputeLab(container, { escapeHtml, copyToClipboard });
    });

    bindCopyButtons(container, copyToClipboard);
  }

  // =========================================================================
  // 2. KUBERNETES (GKE) INTERACTIVE CLUSTER LAB
  // =========================================================================
  const k8sState = {
    mode: "autopilot", // autopilot | standard
    replicas: 3,
    cpuReq: 500, // m
    ramReq: 512, // Mi
    ramLim: 1024, // Mi
    readiness: true,
    workloadIdentity: true,
    privateCluster: true,
    negGateway: true,
    gcsfuse: false,
    spot: false,
    vpaAutoConflict: false,
    brokenPod: false,
    memSpike: false,
    inspected: "apiserver",
    eventLog: "Cluster healthy. Click any Control Plane component or simulate traffic/chaos below!"
  };

  const K8S_COMPONENTS = {
    apiserver: "kube-apiserver (Control Plane): TLS/REST front door validating all kubectl & CI manifests before writing to etcd.",
    etcd: "etcd (Control Plane): Distributed key-value ledger holding the entire cluster's desired state & ConfigMaps/Secrets.",
    scheduler: "kube-scheduler (Control Plane): Watches Pending Pods and selects Worker Nodes matching CPU/RAM requests & affinity.",
    controller: "Controller Manager + Cloud Controller: Runs reconciliation loops (Desired=3, Actual=2 -> boot 1!) & provisions GCP LBs/Hyperdisks.",
    kubelet: "kubelet (Worker Node): Node agent pulling Pod specs from API server, starting containers via containerd & running readiness/liveness probes.",
    dataplane: "Dataplane V2 (Cilium eBPF): Kernel-level fast Pod routing, NetworkPolicy firewalling, and Container-Native NEG endpoints."
  };

  function renderKubernetesLab(container, { escapeHtml, copyToClipboard }) {
    const isAuto = k8sState.mode === "autopilot";
    const oom = k8sState.memSpike && k8sState.ramLim < 900;
    const nodeCapCpu = 4000; // 4 vCPU per node
    const podsPerNode = Math.max(1, Math.floor(nodeCapCpu / k8sState.cpuReq));
    const neededNodes = Math.ceil(k8sState.replicas / podsPerNode);
    const maxStandardNodes = 2; // Simulate standard node limit before autoscaler adds 3rd
    const pendingPods = !isAuto && neededNodes > maxStandardNodes ? k8sState.replicas - maxStandardNodes * podsPerNode : 0;
    const activeNodes = isAuto ? neededNodes : Math.min(neededNodes, 4);

    // Build Pod list
    const pods = [];
    for (let i = 0; i < k8sState.replicas; i++) {
      let status = "Running";
      let ready = true;
      if (i >= k8sState.replicas - pendingPods) {
        status = "Pending";
        ready = false;
      } else if (oom && i === 0) {
        status = "OOMKilled (137)";
        ready = false;
      } else if (k8sState.brokenPod && i === 0) {
        status = k8sState.readiness ? "NotReady" : "502 Traffic Leak!";
        ready = false;
      }
      pods.push({ id: `api-${i + 1}`, status, ready, node: (i % activeNodes) + 1 });
    }

    const totalReqCpu = (k8sState.replicas * k8sState.cpuReq) / 1000;
    const totalReqRam = (k8sState.replicas * k8sState.ramReq) / 1024;
    const mult = k8sState.spot ? 0.32 : 1;
    const ctrlFee = isAuto ? 0 : 73; // 1st Autopilot cluster free vs Regional Standard
    const monthlyCost = isAuto
      ? (totalReqCpu * 0.0445 + totalReqRam * 0.0049) * 730 * mult
      : ctrlFee + activeNodes * 4 * 0.0475 * 730 * mult;

    const warnings = [];
    if (k8sState.vpaAutoConflict) warnings.push("HPA + VPA CPU Conflict! Never auto-scale CPU with both HPA and VPA simultaneously — set VPA to updateMode: 'Off'.");
    if (!k8sState.readiness) warnings.push("Missing readinessProbe: Broken/warming Pods still receive Load Balancer requests (HTTP 502s during rolling updates!).");
    if (!k8sState.workloadIdentity) warnings.push("Security Warning: Workload Identity OFF — exporting static GCP JSON keys into K8s Secrets creates credential-leak risk!");
    if (oom) warnings.push(`OOMKilled (Exit 137): Memory spike (900Mi) exceeded limits.memory (${k8sState.ramLim}Mi)!`);
    if (pendingPods > 0) warnings.push(`${pendingPods} Pods stuck in Pending: Standard pool hit max capacity — Cluster Autoscaler / NAP must provision Node ${activeNodes + 1}!`);

    const yamlOrCli = `${
      isAuto
        ? `gcloud container clusters create-auto prod-k8s --region=us-central1${k8sState.privateCluster ? " --enable-private-nodes" : ""}`
        : `gcloud container clusters create prod-k8s --region=us-central1 --enable-dataplane-v2 --num-nodes=${activeNodes} --enable-autoscaling --min-nodes=1 --max-nodes=6${
            k8sState.workloadIdentity ? " --workload-pool=MY_PROJ.svc.id.goog" : ""
          }`
    }\n\n# Workload Snippet:\nspec:\n  ${k8sState.workloadIdentity ? "serviceAccountName: api-ksa  # Workload Identity!\n  " : ""}${
      k8sState.spot ? 'nodeSelector: { cloud.google.com/gke-spot: "true" }\n  ' : ""
    }containers:\n    - name: api\n      resources:\n        requests: { cpu: "${k8sState.cpuReq}m", memory: "${k8sState.ramReq}Mi" }\n        limits:   { memory: "${k8sState.ramLim}Mi" }${
      k8sState.readiness ? "\n      readinessProbe:\n        httpGet: { path: /healthz, port: 8080 }" : ""
    }${k8sState.gcsfuse ? "\n      volumeMounts: [{ name: gcs-models, mountPath: /models }]  # gcsfuse CSI!" : ""}`;

    container.innerHTML = `
      <div class="pg-grid">
        <div class="card">
          <h3 style="margin-top:0;">1. Configure GKE Cluster &amp; Pods</h3>
          <div class="control-grid">
            <div class="field">
              <label for="pgK8sMode">Cluster Mode</label>
              <select id="pgK8sMode">
                <option value="autopilot" ${isAuto ? "selected" : ""}>GKE Autopilot (Per-Pod Billing, 1st Free)</option>
                <option value="standard" ${!isAuto ? "selected" : ""}>GKE Standard (Per-Node VM Billing)</option>
              </select>
            </div>
            <div class="field">
              <label for="pgK8sRep">Deployment Replicas: <strong>${k8sState.replicas}</strong></label>
              <input id="pgK8sRep" type="range" min="1" max="12" value="${k8sState.replicas}" />
            </div>
            <div class="field">
              <label for="pgK8sCpu">Pod CPU Request: <strong>${k8sState.cpuReq}m</strong></label>
              <input id="pgK8sCpu" type="range" min="250" max="2000" step="250" value="${k8sState.cpuReq}" />
            </div>
            <div class="field">
              <label for="pgK8sLim">Pod RAM Limit: <strong>${k8sState.ramLim}Mi</strong></label>
              <input id="pgK8sLim" type="range" min="256" max="2048" step="128" value="${k8sState.ramLim}" />
            </div>
          </div>

          <div class="pg-toggles">
            <label><input type="checkbox" id="pgK8sReady" ${k8sState.readiness ? "checked" : ""} /> <code>readinessProbe</code></label>
            <label><input type="checkbox" id="pgK8sWi" ${k8sState.workloadIdentity ? "checked" : ""} /> Workload Identity</label>
            <label><input type="checkbox" id="pgK8sPriv" ${k8sState.privateCluster ? "checked" : ""} /> Private Nodes</label>
            <label><input type="checkbox" id="pgK8sNeg" ${k8sState.negGateway ? "checked" : ""} /> Gateway + NEGs</label>
            <label><input type="checkbox" id="pgK8sFuse" ${k8sState.gcsfuse ? "checked" : ""} /> <code>gcsfuse</code> CSI</label>
            <label><input type="checkbox" id="pgK8sSpot" ${k8sState.spot ? "checked" : ""} /> Spot Pods/Nodes</label>
            <label><input type="checkbox" id="pgK8sVpa" ${k8sState.vpaAutoConflict ? "checked" : ""} /> VPA Auto CPU (Conflict!)</label>
          </div>

          <div class="pg-actions">
            <button class="btn-primary" type="button" id="k8sSpikeBtn">${pgIcon("bar-chart", 14)}<span>Spike Traffic (HPA)</span></button>
            <button class="btn-ghost" type="button" id="k8sBreakBtn">${pgIcon("shield-alert", 14)}<span>Fail Health Check on Pod 1</span></button>
            <button class="btn-ghost" type="button" id="k8sOomBtn">${pgIcon("alert-triangle", 14)}<span>Trigger 900Mi RAM Spike</span></button>
            <button class="btn-ghost" type="button" id="k8sResetBtn">${pgIcon("check", 14)}<span>Reset Healthy</span></button>
          </div>
        </div>

        <div class="card">
          <h3 style="margin-top:0;">2. Interactive Cluster Visualizer</h3>
          <div class="pg-stats">
            <div class="pg-stat"><span>Monthly Estimate</span><strong>$${monthlyCost.toFixed(2)}/mo</strong></div>
            <div class="pg-stat"><span>Control Plane</span><strong>$${ctrlFee}/mo</strong></div>
            <div class="pg-stat"><span>Active Nodes</span><strong>${activeNodes} GCE VMs</strong></div>
            <div class="pg-stat"><span>Traffic Routing</span><strong>${k8sState.negGateway ? "LB → Pod NEG" : "kube-proxy hop"}</strong></div>
          </div>

          <div class="k8s-cp-bar">
            <span style="font-size:0.74rem;font-weight:700;color:var(--muted);">CONTROL PLANE (Click to inspect):</span>
            ${Object.keys(K8S_COMPONENTS)
              .map(
                (k) =>
                  `<button class="toc-jump-btn ${k8sState.inspected === k ? "active-chip" : ""}" type="button" data-kcomp="${k}">${escapeHtml(k)}</button>`
              )
              .join("")}
          </div>
          <div class="pg-sim-log" style="margin-bottom:10px;">${escapeHtml(K8S_COMPONENTS[k8sState.inspected])}</div>

          <div class="k8s-pod-grid">
            ${pods
              .map((p) => {
                const cls = p.ready ? "ok" : p.status.includes("Pending") ? "warn" : "err";
                return `<div class="k8s-pod-pill ${cls}"><strong>${p.id}</strong><span>${p.status}</span><small>Node ${p.status === "Pending" ? "—" : p.node}</small></div>`;
              })
              .join("")}
          </div>

          <div class="alert ${warnings.length ? "warning" : "tip"}" style="margin-top:10px;">
            ${warnings.length ? `<strong>${pgIcon("alert-triangle", 14)} Cluster Alert:</strong><br/>${warnings.map(escapeHtml).join("<br/>")}` : `<strong>${pgIcon("check", 14)} Healthy GKE Cluster:</strong> ${escapeHtml(k8sState.eventLog)}`}
          </div>

          <div class="code-wrap">
            <button class="copy-btn" type="button" data-copy="pgK8sCode">Copy</button>
            <pre><code id="pgK8sCode">${escapeHtml(yamlOrCli)}</code></pre>
          </div>
        </div>
      </div>
    `;

    const bindVal = (id, key, num = false) => {
      const el = document.getElementById(id);
      el.addEventListener(el.type === "range" ? "input" : "change", () => {
        k8sState[key] = num ? Number(el.value) : el.value;
        renderKubernetesLab(container, { escapeHtml, copyToClipboard });
      });
    };
    const bindChk = (id, key) => {
      const el = document.getElementById(id);
      el.addEventListener("change", () => {
        k8sState[key] = el.checked;
        renderKubernetesLab(container, { escapeHtml, copyToClipboard });
      });
    };

    bindVal("pgK8sMode", "mode");
    bindVal("pgK8sRep", "replicas", true);
    bindVal("pgK8sCpu", "cpuReq", true);
    bindVal("pgK8sLim", "ramLim", true);
    bindChk("pgK8sReady", "readiness");
    bindChk("pgK8sWi", "workloadIdentity");
    bindChk("pgK8sPriv", "privateCluster");
    bindChk("pgK8sNeg", "negGateway");
    bindChk("pgK8sFuse", "gcsfuse");
    bindChk("pgK8sSpot", "spot");
    bindChk("pgK8sVpa", "vpaAutoConflict");

    container.querySelectorAll("[data-kcomp]").forEach((b) => {
      b.addEventListener("click", () => {
        k8sState.inspected = b.dataset.kcomp;
        renderKubernetesLab(container, { escapeHtml, copyToClipboard });
      });
    });

    document.getElementById("k8sSpikeBtn").addEventListener("click", () => {
      k8sState.replicas = Math.min(12, k8sState.replicas + 4);
      k8sState.eventLog = `HPA scaled Deployment to ${k8sState.replicas} Pods; ${isAuto ? "Autopilot auto-provisioned nodes seamlessly!" : "Cluster Autoscaler evaluated node headroom."}`;
      renderKubernetesLab(container, { escapeHtml, copyToClipboard });
    });
    document.getElementById("k8sBreakBtn").addEventListener("click", () => {
      k8sState.brokenPod = !k8sState.brokenPod;
      k8sState.eventLog = k8sState.brokenPod
        ? k8sState.readiness
          ? "Pod api-1 failed readinessProbe -> cleanly pulled from Service Endpoints (0 dropped user requests!)."
          : "Pod api-1 failed WITHOUT readinessProbe -> Service kept routing traffic to broken Pod (HTTP 502s!)."
        : "Pod api-1 recovered.";
      renderKubernetesLab(container, { escapeHtml, copyToClipboard });
    });
    document.getElementById("k8sOomBtn").addEventListener("click", () => {
      k8sState.memSpike = !k8sState.memSpike;
      k8sState.eventLog = k8sState.memSpike
        ? k8sState.ramLim < 900
          ? `OOMKilled (Exit 137)! Spike of 900Mi exceeded limits.memory (${k8sState.ramLim}Mi).`
          : `900Mi spike survived cleanly within ${k8sState.ramLim}Mi limit.`
        : "Memory returned to normal.";
      renderKubernetesLab(container, { escapeHtml, copyToClipboard });
    });
    document.getElementById("k8sResetBtn").addEventListener("click", () => {
      Object.assign(k8sState, { replicas: 3, brokenPod: false, memSpike: false, vpaAutoConflict: false, readiness: true, eventLog: "Cluster reset to healthy state." });
      renderKubernetesLab(container, { escapeHtml, copyToClipboard });
    });
    bindCopyButtons(container, copyToClipboard);
  }

  // =========================================================================
  // 3. CLOUD STORAGE (GCS) INTERACTIVE LAB
  // =========================================================================
  const gcsState = {
    storageClass: "STANDARD", // STANDARD | NEARLINE | COLDLINE | ARCHIVE | AUTOCLASS
    location: "region", // region | dual-turbo | multi-region
    hns: true,
    tb: 20,
    actionDay: 10,
    action: "delete", // keep | read | delete
    tinyFiles: false,
    anywhereCache: true,
    softDeleteDays: 7,
    ublaPap: true,
    signedUrls: true,
    wormLock: false
  };

  const GCS_CLASSES = {
    STANDARD: { price: 0.02, minDays: 0, ret: 0, label: "Standard (Hot · 0d min)" },
    NEARLINE: { price: 0.01, minDays: 30, ret: 0.01, label: "Nearline (Monthly · 30d min)" },
    COLDLINE: { price: 0.004, minDays: 90, ret: 0.02, label: "Coldline (Quarterly · 90d min)" },
    ARCHIVE: { price: 0.0012, minDays: 365, ret: 0.05, label: "Archive (Yearly · 365d min · ms read!)" },
    AUTOCLASS: { price: 0.018, minDays: 0, ret: 0, label: "Autoclass (Auto-tiering · $0 read fee)" }
  };

  function renderStorageLab(container, { escapeHtml, copyToClipboard }) {
    const cls = GCS_CLASSES[gcsState.storageClass] || GCS_CLASSES.STANDARD;
    const locMult = gcsState.location === "multi-region" ? 1.3 : gcsState.location === "dual-turbo" ? 1.8 : 1.0;
    const gb = gcsState.tb * 1000;
    const monthlyStore = gb * cls.price * locMult;
    const dailyRate = (cls.price * locMult) / 30;

    let earlyPenalty = 0;
    if (gcsState.action === "delete" && gceRemainingDays() > 0) {
      earlyPenalty = gb * dailyRate * gceRemainingDays();
    }
    function gceRemainingDays() {
      return Math.max(0, cls.minDays - gcsState.actionDay);
    }

    const retrievalFee = gcsState.action === "read" ? gb * cls.ret : 0;
    const softDeleteFee = gcsState.action === "delete" ? gb * cls.price * locMult * (gcsState.softDeleteDays / 30) : 0;
    const tinyOpsFee = gcsState.tinyFiles ? 500 + (gcsState.storageClass === "AUTOCLASS" ? 250 : 0) : 0.25;
    const renameOps = gcsState.hns ? "1 atomic O(1) folder op (<50ms)" : "1,000,000 slow copy+delete ops!";
    const gpuLatency = gcsState.anywhereCache && gcsState.location === "region" ? "~2ms (Zonal NVMe Anywhere Cache)" : "~25–90ms (Remote bucket reads)";

    const traps = [];
    if (earlyPenalty > 0) {
      traps.push(`EARLY DELETION TRAP! Deleting ${gcsState.tb} TB in ${gcsState.storageClass} on Day ${gcsState.actionDay} bills the remaining ${gceRemainingDays()} days = $${Math.round(earlyPenalty).toLocaleString()} penalty!`);
    }
    if (softDeleteFee > 0 && gcsState.action === "delete") {
      traps.push(`Soft Delete (${gcsState.softDeleteDays}d) Billing: Deleted files stay recoverable and bill +$${Math.round(softDeleteFee).toLocaleString()} until retention expires! Set --soft-delete-duration=0 on scratch buckets.`);
    }
    if (gcsState.tinyFiles) {
      traps.push(`100M Tiny 1 KB Files Trap: Class A ops (+ Autoclass per-1K fees) burn ~$${tinyOpsFee}/mo just writing metadata! Batch into Parquet/TFRecord shards.`);
    }
    if (gcsState.location === "multi-region" && gcsState.anywhereCache) {
      traps.push("Location Tip: Internal AI/BigQuery data lakes should use a Single Region (matching compute) to save ~30% vs Multi-Region.");
    }
    if (!gcsState.ublaPap) {
      traps.push("Security Warning: Enable UBLA + Public Access Prevention to ban legacy ACLs and prevent accidental public leaks.");
    }

    const cli = `gcloud storage buckets create gs://acme-datalake-${gcsState.location} \\\n  --location=${gcsState.location === "region" ? "us-central1" : gcsState.location === "dual-turbo" ? "us" : "US"} \\\n  --default-storage-class=${gcsState.storageClass === "AUTOCLASS" ? "STANDARD" : gcsState.storageClass} \\\n  ${gcsState.ublaPap ? "--uniform-bucket-level-access \\\n  --public-access-prevention \\\n  " : ""}${gcsState.hns ? "--enable-hierarchical-namespace \\\n  " : ""}${gcsState.storageClass === "AUTOCLASS" ? "--enable-autoclass \\\n  " : ""}--soft-delete-duration=${gcsState.softDeleteDays}d`;

    container.innerHTML = `
      <div class="pg-presets">
        <span class="pg-preset-label">Quick Scenarios:</span>
        <button class="btn-ghost pg-preset" data-p="archive-trap">${pgIcon("alert-triangle", 14)}<span>Archive Day-10 Trap</span></button>
        <button class="btn-ghost pg-preset" data-p="ai-lake">${pgIcon("sparkles", 14)}<span>AI Lake (HNS + Anywhere Cache)</span></button>
        <button class="btn-ghost pg-preset" data-p="tiny-files">${pgIcon("database", 14)}<span>100M Tiny Files Trap</span></button>
      </div>

      <div class="pg-grid">
        <div class="card">
          <h3 style="margin-top:0;">1. Configure GCS Bucket &amp; Action</h3>
          <div class="control-grid">
            <div class="field">
              <label for="pgGcsCls">Storage Class</label>
              <select id="pgGcsCls">
                ${Object.entries(GCS_CLASSES).map(([k, v]) => `<option value="${k}" ${gcsState.storageClass === k ? "selected" : ""}>${escapeHtml(v.label)}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label for="pgGcsLoc">Bucket Location</label>
              <select id="pgGcsLoc">
                <option value="region" ${gcsState.location === "region" ? "selected" : ""}>Single Region (us-central1 · Lowest Cost)</option>
                <option value="dual-turbo" ${gcsState.location === "dual-turbo" ? "selected" : ""}>Dual-Region + Turbo Replication (15m RPO)</option>
                <option value="multi-region" ${gcsState.location === "multi-region" ? "selected" : ""}>Multi-Region (US · ~30% premium)</option>
              </select>
            </div>
            <div class="field">
              <label for="pgGcsTb">Dataset Size: <strong>${gcsState.tb} TB</strong></label>
              <input id="pgGcsTb" type="range" min="1" max="100" value="${gcsState.tb}" />
            </div>
            <div class="field">
              <label for="pgGcsDay">Day of Action: <strong>Day ${gcsState.actionDay}</strong></label>
              <input id="pgGcsDay" type="range" min="1" max="400" value="${gcsState.actionDay}" />
            </div>
            <div class="field">
              <label for="pgGcsAct">Simulated Action on Day ${gcsState.actionDay}</label>
              <select id="pgGcsAct">
                <option value="keep" ${gcsState.action === "keep" ? "selected" : ""}>Keep Stored</option>
                <option value="read" ${gcsState.action === "read" ? "selected" : ""}>Read Entire ${gcsState.tb} TB Once</option>
                <option value="delete" ${gcsState.action === "delete" ? "selected" : ""}>Delete / Overwrite on Day ${gcsState.actionDay}</option>
              </select>
            </div>
            <div class="field">
              <label for="pgGcsSoft">Soft Delete Window</label>
              <select id="pgGcsSoft">
                <option value="7" ${gcsState.softDeleteDays === 7 ? "selected" : ""}>7 Days (Default Recycle Bin)</option>
                <option value="0" ${gcsState.softDeleteDays === 0 ? "selected" : ""}>0 Days (Disabled for Scratch)</option>
              </select>
            </div>
          </div>

          <div class="pg-toggles">
            <label><input type="checkbox" id="pgGcsHns" ${gcsState.hns ? "checked" : ""} /> Hierarchical Namespace (HNS)</label>
            <label><input type="checkbox" id="pgGcsCache" ${gcsState.anywhereCache ? "checked" : ""} /> Anywhere Cache (SSD)</label>
            <label><input type="checkbox" id="pgGcsTiny" ${gcsState.tinyFiles ? "checked" : ""} /> 100M Tiny 1 KB Files</label>
            <label><input type="checkbox" id="pgGcsUbla" ${gcsState.ublaPap ? "checked" : ""} /> UBLA + PAP</label>
            <label><input type="checkbox" id="pgGcsSigned" ${gcsState.signedUrls ? "checked" : ""} /> Signed URLs</label>
            <label><input type="checkbox" id="pgGcsWorm" ${gcsState.wormLock ? "checked" : ""} /> Bucket Lock (WORM)</label>
          </div>
        </div>

        <div class="card">
          <h3 style="margin-top:0;">2. Live Billing, Latency &amp; Traps</h3>
          <div class="pg-stats">
            <div class="pg-stat"><span>Base Monthly Store</span><strong>$${Math.round(monthlyStore).toLocaleString()}</strong></div>
            <div class="pg-stat"><span>Early Deletion Penalty</span><strong style="color:${earlyPenalty ? "var(--red)" : "inherit"};">$${Math.round(earlyPenalty).toLocaleString()}</strong></div>
            <div class="pg-stat"><span>Retrieval + Ops + SoftDel</span><strong>$${Math.round(retrievalFee + softDeleteFee + tinyOpsFee).toLocaleString()}</strong></div>
            <div class="pg-stat"><span>1M-File Folder Rename</span><strong style="font-size:0.82rem;">${renameOps}</strong></div>
          </div>
          <p style="font-size:0.85rem;color:var(--muted);"><strong>50-GPU Read Speed:</strong> ${gpuLatency} | <strong>Signed URLs:</strong> ${gcsState.signedUrls ? "Direct browser→GCS (0 API proxy load)" : "Proxied through API"}</p>

          <div class="alert ${traps.length ? (earlyPenalty || gcsState.tinyFiles ? "caution" : "warning") : "tip"}">
            ${traps.length ? `<strong>${pgIcon("alert-triangle", 14)} GCS Trap Triggered:</strong><br/>${traps.map(escapeHtml).join("<br/>")}` : `<strong>${pgIcon("check", 14)} Clean GCS Setup:</strong> Sub-second first-byte latency, optimal cost tier, and strong IAM guardrails.${gcsState.wormLock ? " WORM Bucket Lock prevents early deletion by anyone!" : ""}`}
          </div>

          <div class="code-wrap">
            <button class="copy-btn" type="button" data-copy="pgGcsCli">Copy</button>
            <pre><code id="pgGcsCli">${escapeHtml(cli)}</code></pre>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll(".pg-preset").forEach((b) => {
      b.addEventListener("click", () => {
        const p = b.dataset.p;
        if (p === "archive-trap") Object.assign(gcsState, { storageClass: "ARCHIVE", tb: 20, actionDay: 10, action: "delete", softDeleteDays: 7, tinyFiles: false, ublaPap: true });
        else if (p === "ai-lake") Object.assign(gcsState, { storageClass: "STANDARD", location: "region", hns: true, anywhereCache: true, tb: 20, action: "keep", tinyFiles: false, softDeleteDays: 0, ublaPap: true });
        else if (p === "tiny-files") Object.assign(gcsState, { storageClass: "AUTOCLASS", tinyFiles: true, hns: false, action: "keep", ublaPap: true });
        renderStorageLab(container, { escapeHtml, copyToClipboard });
      });
    });

    const bind = (id, key, num = false, chk = false) => {
      const el = document.getElementById(id);
      el.addEventListener(el.type === "range" ? "input" : "change", () => {
        gcsState[key] = chk ? el.checked : num ? Number(el.value) : el.value;
        renderStorageLab(container, { escapeHtml, copyToClipboard });
      });
    };
    bind("pgGcsCls", "storageClass");
    bind("pgGcsLoc", "location");
    bind("pgGcsTb", "tb", true);
    bind("pgGcsDay", "actionDay", true);
    bind("pgGcsAct", "action");
    bind("pgGcsSoft", "softDeleteDays", true);
    bind("pgGcsHns", "hns", false, true);
    bind("pgGcsCache", "anywhereCache", false, true);
    bind("pgGcsTiny", "tinyFiles", false, true);
    bind("pgGcsUbla", "ublaPap", false, true);
    bind("pgGcsSigned", "signedUrls", false, true);
    bind("pgGcsWorm", "wormLock", false, true);
    bindCopyButtons(container, copyToClipboard);
  }

  // =========================================================================
  // 4. BIGQUERY INTERACTIVE INTERNALS & COST LAB
  // =========================================================================
  const bqState = {
    layout: "part-cluster", // unpart | part | part-cluster | mv
    reqPartFilter: true,
    queryPreset: "pruned", // select-star-limit | pruned | extract-trap | time-travel
    computeModel: "on-demand", // on-demand | enterprise
    storageModel: "physical", // logical | physical
    compression: 5,
    ageDays: 120,
    rewindHours: 2
  };

  const BQ_COLS = ["event_id", "event_date", "country", "user_id", "price", "device", "browser", "raw_json"];

  function renderBigQueryLab(container, { escapeHtml, copyToClipboard }) {
    const isSelectAll = bqState.queryPreset === "select-star-limit";
    const isExtractTrap = bqState.queryPreset === "extract-trap";
    const isTimeTravel = bqState.queryPreset === "time-travel";

    const colsScanned = isSelectAll || isTimeTravel ? 8 : 3; // event_date, country, price
    const canPruneParts = (bqState.layout === "part" || bqState.layout === "part-cluster" || bqState.layout === "mv") && !isExtractTrap;
    const partsScanned = bqState.layout === "mv" && bqState.queryPreset === "pruned" ? 1 : canPruneParts ? 1 : 10;
    const clusterFactor = bqState.layout === "part-cluster" && bqState.queryPreset === "pruned" ? 0.35 : 1;
    const mvFactor = bqState.layout === "mv" && bqState.queryPreset === "pruned" ? 0.05 : 1;

    const totalTableTiB = 10;
    const scannedTiB = Math.max(0.003, totalTableTiB * (colsScanned / 8) * (partsScanned / 10) * clusterFactor * mvFactor);
    const queryCost = bqState.computeModel === "on-demand" ? scannedTiB * 6.25 : 0.04; // slot cost slice

    const logicalTb = 50;
    const isLongTerm = bqState.ageDays >= 90;
    const storRate = bqState.storageModel === "logical" ? (isLongTerm ? 0.01 : 0.02) : isLongTerm ? 0.02 : 0.04;
    const effectiveGb = bqState.storageModel === "logical" ? logicalTb * 1000 : (logicalTb * 1000) / bqState.compression;
    const monthlyStorCost = effectiveGb * storRate;

    const blockedByFilter = bqState.reqPartFilter && isSelectAll && (bqState.layout === "part" || bqState.layout === "part-cluster");

    const sqlMap = {
      "select-star-limit": "SELECT * FROM `proj.analytics.events` LIMIT 5;",
      pruned: "SELECT country, SUM(price) FROM `proj.analytics.events`\nWHERE event_date = '2026-12-01' GROUP BY 1;",
      "extract-trap": "SELECT country, SUM(price) FROM `proj.analytics.events`\nWHERE EXTRACT(YEAR FROM event_date) = 2026 GROUP BY 1;",
      "time-travel": `SELECT * FROM \`proj.analytics.events\`\nFOR SYSTEM_TIME AS OF TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL ${bqState.rewindHours} HOUR);`
    };

    const traps = [];
    if (isSelectAll) traps.push(blockedByFilter ? "[SAVED] require_partition_filter=TRUE! BigQuery rejected this unpartitioned SELECT * scan before spending $62.50!" : "[COST TRAP] $62.50 SELECT * LIMIT 5 TRAP! LIMIT does NOT reduce bytes scanned — Capacitor scanned ALL 8 columns across all 10 partitions!");
    if (isExtractTrap) traps.push("[TRAP] Partition Pruning Busted! Wrapping event_date inside EXTRACT(YEAR FROM ...) forced BigQuery to scan ALL 10 partitions!");
    if (bqState.storageModel === "logical" && bqState.compression > 2) traps.push(`[TIP] Money Left on Table: At ${bqState.compression}x compression (>2x), switching to Physical Storage saves ~${Math.round((1 - 2 / bqState.compression) * 100)}%!`);

    container.innerHTML = `
      <div class="pg-presets">
        <span class="pg-preset-label">Quick Scenarios:</span>
        <button class="btn-ghost pg-preset" data-p="limit-trap">${pgIcon("alert-triangle", 14)}<span>SELECT * LIMIT 5 Trap</span></button>
        <button class="btn-ghost pg-preset" data-p="surgical">${pgIcon("check", 14)}<span>Pruned + Clustered + Physical</span></button>
        <button class="btn-ghost pg-preset" data-p="extract">${pgIcon("shield-alert", 14)}<span>EXTRACT() Pruning Buster</span></button>
        <button class="btn-ghost pg-preset" data-p="timetravel">${pgIcon("arrow-left", 14)}<span>7-Day Time Travel Recovery</span></button>
      </div>

      <div class="pg-grid">
        <div class="card">
          <h3 style="margin-top:0;">1. Table Design, Query &amp; Storage</h3>
          <div class="control-grid">
            <div class="field">
              <label for="pgBqLayout">Table Optimization</label>
              <select id="pgBqLayout">
                <option value="unpart" ${bqState.layout === "unpart" ? "selected" : ""}>Unpartitioned Table (10 TB)</option>
                <option value="part" ${bqState.layout === "part" ? "selected" : ""}>Partitioned by event_date</option>
                <option value="part-cluster" ${bqState.layout === "part-cluster" ? "selected" : ""}>Partitioned + Clustered (country, user_id)</option>
                <option value="mv" ${bqState.layout === "mv" ? "selected" : ""}>Materialized View + Smart Tuning + BI Engine</option>
              </select>
            </div>
            <div class="field">
              <label for="pgBqQuery">SQL Query Preset</label>
              <select id="pgBqQuery">
                <option value="select-star-limit" ${bqState.queryPreset === "select-star-limit" ? "selected" : ""}>SELECT * ... LIMIT 5 (Trap!)</option>
                <option value="pruned" ${bqState.queryPreset === "pruned" ? "selected" : ""}>SELECT country, SUM(price) WHERE date=...</option>
                <option value="extract-trap" ${bqState.queryPreset === "extract-trap" ? "selected" : ""}>WHERE EXTRACT(YEAR FROM event_date)=2026</option>
                <option value="time-travel" ${bqState.queryPreset === "time-travel" ? "selected" : ""}>Time Travel Snapshot Recovery</option>
              </select>
            </div>
            <div class="field">
              <label for="pgBqStor">Storage Billing (50 TB Logical)</label>
              <select id="pgBqStor">
                <option value="logical" ${bqState.storageModel === "logical" ? "selected" : ""}>Logical (Uncompressed Bytes)</option>
                <option value="physical" ${bqState.storageModel === "physical" ? "selected" : ""}>Physical (Compressed Capacitor + Time Travel)</option>
              </select>
            </div>
            <div class="field">
              <label for="pgBqComp">Compression Ratio: <strong>${bqState.compression}x</strong></label>
              <input id="pgBqComp" type="range" min="1" max="8" value="${bqState.compression}" />
            </div>
            <div class="field">
              <label for="pgBqAge">Partition Age: <strong>${bqState.ageDays} days</strong> ${isLongTerm ? "(50% Long-Term!)" : "(Active)"}</label>
              <input id="pgBqAge" type="range" min="1" max="180" value="${bqState.ageDays}" />
            </div>
            <div class="field">
              <label for="pgBqRew">Time Travel Rewind: <strong>${bqState.rewindHours}h ago</strong></label>
              <input id="pgBqRew" type="range" min="1" max="168" value="${bqState.rewindHours}" />
            </div>
          </div>

          <div class="pg-toggles">
            <label><input type="checkbox" id="pgBqReqFilter" ${bqState.reqPartFilter ? "checked" : ""} /> <code>require_partition_filter = TRUE</code></label>
          </div>

          <h4 style="margin:12px 0 6px;">Capacitor Column &amp; Partition Scanner Grid (8 Cols × 10 Days)</h4>
          <div class="bq-grid">
            <div class="bq-grid-head">
              ${BQ_COLS.map((c) => `<span>${c}</span>`).join("")}
            </div>
            ${Array.from({ length: 10 }, (_, d) => {
              const dayHit = d < partsScanned;
              return `<div class="bq-grid-row">
                ${BQ_COLS.map((c, ci) => {
                  const colHit = isSelectAll || isTimeTravel || c === "event_date" || c === "country" || c === "price";
                  const lit = !blockedByFilter && dayHit && colHit;
                  return `<div class="bq-cell ${lit ? "lit" : ""}" title="Day ${d + 1} · ${c}"></div>`;
                }).join("")}
              </div>`;
            }).join("")}
          </div>
          <small style="color:var(--muted);">Amber cells = read by Dremel Slots across Jupiter; Dark cells = skipped by Capacitor / Partition Pruning!</small>
        </div>

        <div class="card">
          <h3 style="margin-top:0;">2. Dry-Run Cost &amp; Storage Impact</h3>
          <div class="pg-stats">
            <div class="pg-stat"><span>Dry-Run Scanned</span><strong>${blockedByFilter ? "BLOCKED (0 B)" : `${scannedTiB.toFixed(3)} TiB`}</strong></div>
            <div class="pg-stat"><span>Single Query Cost</span><strong style="color:${queryCost > 5 && !blockedByFilter ? "var(--red)" : "var(--green)"};">${blockedByFilter ? "$0.00" : `$${queryCost.toFixed(2)}`}</strong></div>
            <div class="pg-stat"><span>50 TB Monthly Storage</span><strong>$${Math.round(monthlyStorCost).toLocaleString()}/mo</strong></div>
            <div class="pg-stat"><span>90-Day Partition Tier</span><strong>${isLongTerm ? "Long-Term (~50% off)" : "Active Rate"}</strong></div>
          </div>

          <div class="alert ${blockedByFilter ? "tip" : traps.length ? "warning" : "tip"}">
            ${traps.length ? traps.map(escapeHtml).join("<br/>") : `<strong>${pgIcon("check", 14)} Optimal BigQuery Pattern:</strong> Capacitor + Partition Pruning + Physical Storage slashed query & storage spend by >95%!`}
          </div>

          <div class="code-wrap">
            <button class="copy-btn" type="button" data-copy="pgBqSql">Copy</button>
            <pre><code id="pgBqSql">${escapeHtml(sqlMap[bqState.queryPreset] + `\n\n# CLI Dry-Run Check ($0):\nbq query --use_legacy_sql=false --dry_run --maximum_bytes_billed=10737418240 '...'`)}</code></pre>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll(".pg-preset").forEach((b) => {
      b.addEventListener("click", () => {
        const p = b.dataset.p;
        if (p === "limit-trap") Object.assign(bqState, { layout: "unpart", reqPartFilter: false, queryPreset: "select-star-limit", storageModel: "logical" });
        else if (p === "surgical") Object.assign(bqState, { layout: "part-cluster", reqPartFilter: true, queryPreset: "pruned", storageModel: "physical", compression: 5, ageDays: 120 });
        else if (p === "extract") Object.assign(bqState, { layout: "part-cluster", reqPartFilter: true, queryPreset: "extract-trap" });
        else if (p === "timetravel") Object.assign(bqState, { queryPreset: "time-travel", rewindHours: 2 });
        renderBigQueryLab(container, { escapeHtml, copyToClipboard });
      });
    });

    const bind = (id, key, num = false, chk = false) => {
      const el = document.getElementById(id);
      el.addEventListener(el.type === "range" ? "input" : "change", () => {
        bqState[key] = chk ? el.checked : num ? Number(el.value) : el.value;
        renderBigQueryLab(container, { escapeHtml, copyToClipboard });
      });
    };
    bind("pgBqLayout", "layout");
    bind("pgBqQuery", "queryPreset");
    bind("pgBqStor", "storageModel");
    bind("pgBqComp", "compression", true);
    bind("pgBqAge", "ageDays", true);
    bind("pgBqRew", "rewindHours", true);
    bind("pgBqReqFilter", "reqPartFilter", false, true);
    bindCopyButtons(container, copyToClipboard);
  }

  // =========================================================================
  // 5. VERTEX AI INTERACTIVE FACTORY LAB
  // =========================================================================
  const vxState = {
    mode: "rag", // genai | rag | custom
    docsScale: "15k", // 15k | 5m
    vectorEngine: "bq-vector", // bq-vector | vertex-search | dedicated-nodes
    modelTier: "flash", // flash | pro
    inputM: 100,
    contextCache: true,
    batchApi: false,
    alwaysGrounding: false,
    featureStore: true,
    spotCheckpoints: true,
    idleShutdown: true,
    simMsg: "Toggle features or click 'Simulate Spot Preemption' / 'Test Feature Skew' to see Vertex AI mechanics in action!"
  };

  function renderVertexLab(container, { escapeHtml, copyToClipboard }) {
    const rateIn = vxState.modelTier === "flash" ? 0.75 : 3.5;
    const cacheFactor = vxState.contextCache ? 0.35 : 1.0;
    const batchFactor = vxState.batchApi ? 0.5 : 1.0;
    const tokenCost = vxState.inputM * rateIn * cacheFactor * batchFactor + (vxState.inputM * 0.2) * (vxState.modelTier === "flash" ? 3.75 : 10.5) * batchFactor;
    const groundingCost = vxState.alwaysGrounding ? 350 : 0;
    const vectorNodeCost = vxState.mode === "rag" && vxState.vectorEngine === "dedicated-nodes" ? 640 : 0;
    const workbenchCost = vxState.mode === "custom" ? (vxState.idleShutdown ? 180 : 1450) : 0;
    const trainCost = vxState.mode === "custom" ? (vxState.spotCheckpoints ? 320 : 960) : 0;
    const totalCost = tokenCost + groundingCost + vectorNodeCost + workbenchCost + trainCost;

    const traps = [];
    if (vxState.mode === "rag" && vxState.docsScale === "15k" && vxState.vectorEngine === "dedicated-nodes") {
      traps.push("[COST TRAP] Vector Search Idle Node Trap! Deploying 24/7 ScaNN index nodes for 15K docs costs ~$640/mo even at 0 queries — switch to BigQuery VECTOR_SEARCH or Vertex AI Search!");
    }
    if (vxState.alwaysGrounding) {
      traps.push("[TRAP] Always-On Grounding Surcharge: Firing Google Search Grounding on every casual turn adds ~$35/1K requests — invoke it selectively via tool calling!");
    }
    if (vxState.mode === "custom" && !vxState.featureStore) {
      traps.push("[ALERT] Training-Serving Skew Alert! Offline SQL features diverge from live Python inference — enable Vertex AI Feature Store for identical <10ms serving!");
    }
    if (vxState.mode === "custom" && !vxState.idleShutdown) {
      traps.push("[COST TRAP] Weekend Workbench Bleed: GPU notebooks running 24/7 waste ~$1,270/mo — set Auto-Idle Shutdown to 60 minutes!");
    }

    const pyCode = `from google import genai
from google.genai import types
from pydantic import BaseModel

# Zero API keys: uses ADC + VPC-SC zero-data-retention perimeter!
client = genai.Client(vertexai=True, project="my-project", location="us-central1")

class Answer(BaseModel):
    summary: str
    citations: list[str]

res = client.models.generate_content(
    model="${vxState.modelTier === "flash" ? "gemini-2.5-flash" : "gemini-2.5-pro"}",
    contents="Analyze enterprise RAG design.",
    config=types.GenerateContentConfig(response_mime_type="application/json", response_schema=Answer)
)`;

    container.innerHTML = `
      <div class="pg-presets">
        <span class="pg-preset-label">Quick Scenarios:</span>
        <button class="btn-ghost pg-preset" data-p="smart-rag">${pgIcon("check", 14)}<span>Smart 15K RAG (BQ Vector)</span></button>
        <button class="btn-ghost pg-preset" data-p="vector-trap">${pgIcon("alert-triangle", 14)}<span>24/7 Vector Node Trap</span></button>
        <button class="btn-ghost pg-preset" data-p="batch-cache">${pgIcon("dollar", 14)}<span>50%-Off Batch + Cache</span></button>
        <button class="btn-ghost pg-preset" data-p="skew-mlops">${pgIcon("cpu", 14)}<span>Custom MLOps + Spot</span></button>
      </div>

      <div class="pg-grid">
        <div class="card">
          <h3 style="margin-top:0;">1. Configure Vertex AI Stack</h3>
          <div class="control-grid">
            <div class="field">
              <label for="pgVxMode">Vertex AI Wing / Use Case</label>
              <select id="pgVxMode">
                <option value="genai" ${vxState.mode === "genai" ? "selected" : ""}>Wing 1: Serverless Gemini API</option>
                <option value="rag" ${vxState.mode === "rag" ? "selected" : ""}>Wing 1: Enterprise RAG &amp; Vectors</option>
                <option value="custom" ${vxState.mode === "custom" ? "selected" : ""}>Wing 2: Custom GPU/TPU MLOps</option>
              </select>
            </div>
            <div class="field">
              <label for="pgVxModel">Gemini Model Tier</label>
              <select id="pgVxModel">
                <option value="flash" ${vxState.modelTier === "flash" ? "selected" : ""}>Gemini Flash (Fast &amp; Low Cost)</option>
                <option value="pro" ${vxState.modelTier === "pro" ? "selected" : ""}>Gemini Pro (Complex Reasoning)</option>
              </select>
            </div>
            <div class="field">
              <label for="pgVxIn">Input Tokens / Month: <strong>${vxState.inputM}M</strong></label>
              <input id="pgVxIn" type="range" min="10" max="500" step="10" value="${vxState.inputM}" />
            </div>
            <div class="field">
              <label for="pgVxScale">RAG Document Corpus</label>
              <select id="pgVxScale">
                <option value="15k" ${vxState.docsScale === "15k" ? "selected" : ""}>15,000 Chunks (Startup / Internal)</option>
                <option value="5m" ${vxState.docsScale === "5m" ? "selected" : ""}>50,000,000 Vectors (Massive Low-Latency)</option>
              </select>
            </div>
            <div class="field">
              <label for="pgVxVec">Vector Retrieval Engine</label>
              <select id="pgVxVec">
                <option value="bq-vector" ${vxState.vectorEngine === "bq-vector" ? "selected" : ""}>BigQuery VECTOR_SEARCH ($0 idle nodes)</option>
                <option value="vertex-search" ${vxState.vectorEngine === "vertex-search" ? "selected" : ""}>Turnkey Vertex AI Search (ACLs + Citations)</option>
                <option value="dedicated-nodes" ${vxState.vectorEngine === "dedicated-nodes" ? "selected" : ""}>Vertex AI Vector Search (24/7 ScaNN Nodes)</option>
              </select>
            </div>
          </div>

          <div class="pg-toggles">
            <label><input type="checkbox" id="pgVxCache" ${vxState.contextCache ? "checked" : ""} /> Context Caching</label>
            <label><input type="checkbox" id="pgVxBatch" ${vxState.batchApi ? "checked" : ""} /> Batch API (~50% off)</label>
            <label><input type="checkbox" id="pgVxGround" ${vxState.alwaysGrounding ? "checked" : ""} /> Always-On Search Grounding</label>
            <label><input type="checkbox" id="pgVxFs" ${vxState.featureStore ? "checked" : ""} /> Feature Store</label>
            <label><input type="checkbox" id="pgVxSpot" ${vxState.spotCheckpoints ? "checked" : ""} /> Spot GPUs + GCS Checkpoints</label>
            <label><input type="checkbox" id="pgVxIdle" ${vxState.idleShutdown ? "checked" : ""} /> Workbench 60m Idle Stop</label>
          </div>

          <div class="pg-actions">
            <button class="btn-primary" type="button" id="simVxPreempt">${pgIcon("alert-triangle", 14)}<span>Simulate Spot Preemption (Hr 14)</span></button>
            <button class="btn-ghost" type="button" id="simVxSkew">${pgIcon("bar-chart", 14)}<span>Test Feature Skew</span></button>
          </div>
        </div>

        <div class="card">
          <h3 style="margin-top:0;">2. AI Factory Telemetry &amp; SDK</h3>
          <div class="pg-stats">
            <div class="pg-stat"><span>Estimated Monthly Bill</span><strong>$${Math.round(totalCost).toLocaleString()}/mo</strong></div>
            <div class="pg-stat"><span>LLM Tokens</span><strong>$${Math.round(tokenCost)}</strong></div>
            <div class="pg-stat"><span>Vector / MLOps Infra</span><strong>$${Math.round(vectorNodeCost + workbenchCost + trainCost + groundingCost)}</strong></div>
            <div class="pg-stat"><span>Data Privacy</span><strong>Zero Prompt Training</strong></div>
          </div>

          <div class="alert ${traps.length ? "warning" : "tip"}">
            ${traps.length ? traps.map(escapeHtml).join("<br/>") : `<strong>${pgIcon("check", 14)} Optimal Vertex AI Architecture:</strong> Zero idle GPU/vector bleed, schema-enforced JSON, and VPC-SC security!`}
          </div>

          <div class="pg-sim-log">${escapeHtml(vxState.simMsg)}</div>

          <div class="code-wrap">
            <button class="copy-btn" type="button" data-copy="pgVxPy">Copy</button>
            <pre><code id="pgVxPy">${escapeHtml(pyCode)}</code></pre>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll(".pg-preset").forEach((b) => {
      b.addEventListener("click", () => {
        const p = b.dataset.p;
        if (p === "smart-rag") Object.assign(vxState, { mode: "rag", docsScale: "15k", vectorEngine: "bq-vector", modelTier: "flash", contextCache: true, alwaysGrounding: false });
        else if (p === "vector-trap") Object.assign(vxState, { mode: "rag", docsScale: "15k", vectorEngine: "dedicated-nodes", alwaysGrounding: true, modelTier: "pro", contextCache: false });
        else if (p === "batch-cache") Object.assign(vxState, { mode: "genai", modelTier: "flash", inputM: 300, contextCache: true, batchApi: true, alwaysGrounding: false });
        else if (p === "skew-mlops") Object.assign(vxState, { mode: "custom", featureStore: true, spotCheckpoints: true, idleShutdown: true });
        renderVertexLab(container, { escapeHtml, copyToClipboard });
      });
    });

    const bind = (id, key, num = false, chk = false) => {
      const el = document.getElementById(id);
      el.addEventListener(el.type === "range" ? "input" : "change", () => {
        vxState[key] = chk ? el.checked : num ? Number(el.value) : el.value;
        renderVertexLab(container, { escapeHtml, copyToClipboard });
      });
    };
    bind("pgVxMode", "mode");
    bind("pgVxModel", "modelTier");
    bind("pgVxIn", "inputM", true);
    bind("pgVxScale", "docsScale");
    bind("pgVxVec", "vectorEngine");
    bind("pgVxCache", "contextCache", false, true);
    bind("pgVxBatch", "batchApi", false, true);
    bind("pgVxGround", "alwaysGrounding", false, true);
    bind("pgVxFs", "featureStore", false, true);
    bind("pgVxSpot", "spotCheckpoints", false, true);
    bind("pgVxIdle", "idleShutdown", false, true);

    document.getElementById("simVxPreempt").addEventListener("click", () => {
      vxState.simMsg = vxState.spotCheckpoints
        ? "[OK] Spot Preemption at Hour 14: Vertex AI resumed cleanly from the 13h 45m GCS Checkpoint (Anywhere Cache) — 65% cheaper with <15m lost!"
        : "[FAIL] Preemption Lost 14 Hours! Without periodic GCS Checkpointing, training restarts from Epoch 0!";
      renderVertexLab(container, { escapeHtml, copyToClipboard });
    });
    document.getElementById("simVxSkew").addEventListener("click", () => {
      vxState.simMsg = vxState.featureStore
        ? "[OK] Feature Store Active: BigQuery offline training and <10ms online Endpoint compute identical features — 96% AUC preserved!"
        : "[ALERT] Training-Serving Skew Detected! Python API calculated user_7d_spend differently than BigQuery SQL — live AUC dropped 96% -> 78%!";
      renderVertexLab(container, { escapeHtml, copyToClipboard });
    });

    bindCopyButtons(container, copyToClipboard);
  }

  window.GCP_PLAYGROUNDS = {
    render(container, pillar, helpers = DEFAULT_HELPERS) {
      const h = { ...DEFAULT_HELPERS, ...helpers };
      if (pillar === "kubernetes") renderKubernetesLab(container, h);
      else if (pillar === "storage") renderStorageLab(container, h);
      else if (pillar === "bigquery") renderBigQueryLab(container, h);
      else if (pillar === "vertex") renderVertexLab(container, h);
      else renderComputeLab(container, h);
    }
  };
})();
