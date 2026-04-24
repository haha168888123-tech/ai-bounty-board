async function getJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

const walletState = {
  address: "",
  chainId: "",
  connected: false
};

let bountyCache = [];
let submissionCache = [];

function shortAddress(address) {
  if (!address) return "No wallet yet";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function chainName(chainId) {
  const mapping = {
    "0x1": "Ethereum",
    "0xa4b1": "Arbitrum One",
    "0x2105": "Base",
    "0x66eee": "Arbitrum Sepolia",
    "0xaa36a7": "Sepolia"
  };
  return mapping[chainId] || chainId || "Chain unknown";
}

function statusClass(status) {
  if (status === "Hot") return "status-hot";
  if (status === "Trending") return "status-trending";
  return "status-new";
}

function reviewClass(value) {
  if (value === "Winner" || value === "Payout approved") return "review-winner";
  if (value === "Shortlisted") return "review-shortlisted";
  if (value === "Needs changes" || value === "Changes requested") return "review-changes";
  return "review-pending";
}

function renderStats(stats) {
  const root = document.querySelector("#stats-grid");
  root.innerHTML = stats
    .map(
      (item) => `
        <article class="stat-card">
          <span class="eyebrow">${item.label}</span>
          <strong>${item.value}</strong>
        </article>
      `
    )
    .join("");
}

function renderEscrowMetrics(metrics) {
  const summary = document.querySelector("#escrow-summary");
  const lanes = document.querySelector("#escrow-lanes");
  if (!summary || !lanes || !metrics) return;

  summary.innerHTML = [
    { label: "Total locked", value: metrics.totalLocked },
    { label: "Released this month", value: metrics.releasedThisMonth },
    { label: "Funding window", value: metrics.averageFundingWindow },
    { label: "Payout success", value: metrics.payoutSuccessRate }
  ]
    .map(
      (item) => `
        <article class="stat-card">
          <span class="eyebrow">${item.label}</span>
          <strong>${item.value}</strong>
        </article>
      `
    )
    .join("");

  lanes.innerHTML = metrics.lanes
    .map((lane) => {
      const width = Math.max(18, lane.value * 2);
      return `
        <article class="lane-card">
          <div class="bounty-topline">
            <strong>${lane.label}</strong>
            <span class="tag">${lane.value}</span>
          </div>
          <div class="lane-bar">
            <span style="width:${width}%"></span>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderNarrative(narrative) {
  document.querySelector("#problem-copy").textContent = narrative.problem;
  document.querySelector("#solution-copy").textContent = narrative.solution;
  document.querySelector("#hook-copy").textContent = narrative.hook;
}

function renderFeatures(features) {
  const root = document.querySelector("#feature-grid");
  root.innerHTML = features
    .map(
      (item) => `
        <article class="feature-card">
          <p class="eyebrow">Core feature</p>
          <h3>${item.title}</h3>
          <p class="muted">${item.body}</p>
        </article>
      `
    )
    .join("");
}

function renderTimeline(items) {
  const root = document.querySelector("#escrow-timeline");
  root.innerHTML = items
    .map(
      (item, index) => `
        <article class="timeline-step">
          <p class="eyebrow">Step ${index + 1}</p>
          <strong>${item.label}</strong>
          <p class="muted">${item.detail}</p>
        </article>
      `
    )
    .join("");
}

function renderJudgeFaq(items) {
  const root = document.querySelector("#judge-faq");
  root.innerHTML = items
    .map(
      (item) => `
        <article class="faq-item">
          <strong>${item.q}</strong>
          <p class="muted">${item.a}</p>
        </article>
      `
    )
    .join("");
}

function wireRevealAnimations() {
  const items = Array.from(document.querySelectorAll(".reveal"));
  if (!items.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14 }
  );

  items.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 70, 320)}ms`;
    observer.observe(item);
  });
}

function renderWalletState() {
  const status = document.querySelector("#wallet-status");
  const helper = document.querySelector("#wallet-helper");
  const address = document.querySelector("#wallet-address");
  const chain = document.querySelector("#wallet-chain");

  if (!walletState.connected) {
    status.textContent = "Not connected";
    helper.textContent = "Connect a browser wallet to simulate sponsor funding and builder identity.";
    address.textContent = "No wallet yet";
    chain.textContent = "Chain unknown";
    return;
  }

  status.textContent = "Connected";
  helper.textContent = "Wallet state is now available to sponsor creation and builder submission flows.";
  address.textContent = shortAddress(walletState.address);
  chain.textContent = `Connected chain: ${chainName(walletState.chainId)}`;
}

function renderBounties(bounties) {
  bountyCache = bounties;
  const root = document.querySelector("#bounty-list");
  const select = document.querySelector("#bounty-select");

  root.innerHTML = bounties
    .map(
      (bounty) => `
        <article class="bounty-card" data-bounty-id="${bounty.id}">
          <div class="bounty-topline">
            <span class="status-chip ${statusClass(bounty.status)}">${bounty.status}</span>
            <span class="tag">${bounty.chain}</span>
            <span class="tag">${bounty.difficulty}</span>
          </div>
          <h4>${bounty.title}</h4>
          <p class="muted">${bounty.summary}</p>
          <div class="bounty-meta">
            <strong>${bounty.prize}</strong>
            <span class="muted">${bounty.payout}</span>
            <span class="muted">${bounty.timeline}</span>
            <span class="muted">${bounty.applicants} builders watching</span>
          </div>
          <div class="tag-row">
            ${bounty.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}
          </div>
        </article>
      `
    )
    .join("");

  select.innerHTML = bounties
    .map((bounty) => `<option value="${bounty.id}">${bounty.title}</option>`)
    .join("");

  root.querySelectorAll("[data-bounty-id]").forEach((card) => {
    card.addEventListener("click", () => openBountyModal(card.dataset.bountyId));
  });
}

function renderLeaderboard(items) {
  const root = document.querySelector("#leaderboard-list");
  root.innerHTML = items
    .map(
      (item, index) => `
        <article class="leaderboard-item">
          <div class="bounty-topline">
            <strong>#${index + 1} ${item.handle}</strong>
            <span class="tag">${item.skill}</span>
          </div>
          <div class="bounty-meta">
            <span class="muted">${item.wins} wins</span>
            <span class="muted">${item.earned} earned</span>
          </div>
        </article>
      `
    )
    .join("");
}

function renderSubmissions(items) {
  submissionCache = items;
  const root = document.querySelector("#submission-feed");
  root.innerHTML = items
    .map(
      (item) => `
        <article class="submission-item">
          <div class="bounty-topline">
            <strong>${item.team}</strong>
            <span class="tag ${reviewClass(item.stage)}">${item.stage}</span>
            <span class="tag">Score ${item.score}</span>
            <span class="tag ${reviewClass(item.actionState || "Pending")}">${item.actionState || "Pending"}</span>
          </div>
          <p class="muted">${item.note}</p>
          <div class="submission-meta">
            <span class="muted">Bounty: ${item.bountyId}</span>
          </div>
          <div class="action-bar">
            <button class="action-chip" data-submission-action="shortlist" data-submission-id="${item.id}" type="button">Shortlist</button>
            <button class="action-chip" data-submission-action="request_changes" data-submission-id="${item.id}" type="button">Request changes</button>
            <button class="action-chip action-chip-strong" data-submission-action="approve_payout" data-submission-id="${item.id}" type="button">Approve payout</button>
          </div>
        </article>
      `
    )
    .join("");

  root.querySelectorAll("[data-submission-action]").forEach((button) => {
    button.addEventListener("click", async () => {
      const submissionId = button.dataset.submissionId;
      const action = button.dataset.submissionAction;
      const result = await getJson(`/api/submissions/${submissionId}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action })
      });
      submissionCache = submissionCache.map((item) =>
        item.id === submissionId ? { ...item, ...result.submission } : item
      );
      renderSubmissions(submissionCache);
    });
  });
}

function renderArchitecture(items) {
  const root = document.querySelector("#architecture-list");
  root.innerHTML = items.map((item) => `<li>${item}</li>`).join("");
}

async function openBountyModal(id) {
  const modal = document.querySelector("#bounty-modal");
  const content = document.querySelector("#bounty-modal-content");
  if (!modal || !content) return;

  let detail = bountyCache.find((item) => item.id === id);
  try {
    detail = await getJson(`/api/bounties/${id}`);
  } catch (_error) {
    detail = detail || null;
  }
  if (!detail) return;

  content.innerHTML = `
    <p class="eyebrow">Bounty detail</p>
    <h3>${detail.title}</h3>
    <p class="muted">${detail.detail || detail.summary}</p>
    <div class="tag-row">
      <span class="tag">${detail.chain}</span>
      <span class="tag">${detail.prize}</span>
      <span class="tag">${detail.payout}</span>
      <span class="tag">${detail.timeline}</span>
    </div>
    <div class="modal-grid">
      <article class="timeline-step">
        <p class="eyebrow">Sponsor</p>
        <strong>${detail.sponsor}</strong>
        <p class="muted">${detail.applicants} builders watching</p>
      </article>
      <article class="timeline-step">
        <p class="eyebrow">Expected deliverables</p>
        <ul>${(detail.deliverables || []).map((item) => `<li>${item}</li>`).join("")}</ul>
      </article>
    </div>
  `;

  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
}

function closeBountyModal() {
  const modal = document.querySelector("#bounty-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
}

function wireModal() {
  document.querySelector("#close-bounty-modal")?.addEventListener("click", closeBountyModal);
  document.querySelectorAll("[data-close-modal='true']").forEach((node) => {
    node.addEventListener("click", closeBountyModal);
  });
}

function wireBriefStudio() {
  const form = document.querySelector("#brief-form");
  const output = document.querySelector("#brief-output");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    output.innerHTML = `<p class="muted">Generating sponsor brief...</p>`;

    const body = Object.fromEntries(new FormData(form).entries());
    const result = await getJson("/api/assist/brief", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    output.innerHTML = `
      <p class="eyebrow">AI rewrite</p>
      <h4>${result.rewrittenTitle}</h4>
      <p class="muted">${result.pitch}</p>
      <strong>Deliverables</strong>
      <ul>${result.deliverables.map((item) => `<li>${item}</li>`).join("")}</ul>
      <strong>Judging rubric</strong>
      <ul>${result.judging.map((item) => `<li>${item}</li>`).join("")}</ul>
      <strong>Must-have clarity checks</strong>
      <ul>${result.mustHave.map((item) => `<li>${item}</li>`).join("")}</ul>
    `;
  });
}

function wireSubmissionForm() {
  const form = document.querySelector("#submission-form");
  const resultBox = document.querySelector("#submission-result");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    resultBox.innerHTML = `<p class="muted">Submitting to review queue...</p>`;

    const body = Object.fromEntries(new FormData(form).entries());
    if (walletState.connected) {
      body.walletAddress = walletState.address;
    }
    const result = await getJson("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    resultBox.innerHTML = `
      <p class="eyebrow">Submission accepted</p>
      <h4>${result.submission.team}</h4>
      <p class="muted">${result.submission.note}</p>
      <div class="bounty-meta">
        <span class="tag">${result.submission.stage}</span>
        <span class="tag">Score ${result.submission.score}</span>
      </div>
      ${walletState.connected ? `<p class="muted">Submitted from ${shortAddress(walletState.address)}</p>` : ""}
      <ul>${result.checklist.map((item) => `<li>${item}</li>`).join("")}</ul>
    `;

    renderSubmissions([result.submission, ...submissionCache]);
  });
}

function wireCreateBountyForm() {
  const form = document.querySelector("#create-bounty-form");
  const resultBox = document.querySelector("#create-bounty-result");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    resultBox.innerHTML = `<p class="muted">Creating sponsor-ready bounty draft...</p>`;

    const body = Object.fromEntries(new FormData(form).entries());
    if (walletState.connected) {
      body.funder = walletState.address;
    }
    const result = await getJson("/api/bounties", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    resultBox.innerHTML = `
      <p class="eyebrow">Draft created</p>
      <h4>${result.bounty.title}</h4>
      <p class="muted">${result.bounty.summary}</p>
      <div class="bounty-meta">
        <span class="tag">${result.bounty.prize}</span>
        <span class="tag">${result.bounty.payout}</span>
        <span class="tag">${result.bounty.chain}</span>
      </div>
      ${walletState.connected ? `<p class="muted">Escrow sponsor: ${shortAddress(walletState.address)}</p>` : ""}
      <ul>${result.escrowChecklist.map((item) => `<li>${item}</li>`).join("")}</ul>
    `;

    const dashboard = await getJson("/api/dashboard");
    renderBounties(dashboard.bounties);
  });
}

async function connectWallet() {
  if (!window.ethereum) {
    document.querySelector("#wallet-status").textContent = "Wallet missing";
    document.querySelector("#wallet-helper").textContent =
      "No injected wallet was found. Open this page in MetaMask, OKX Wallet, or another compatible browser wallet.";
    return;
  }

  const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
  const chainId = await window.ethereum.request({ method: "eth_chainId" });
  walletState.address = accounts[0] || "";
  walletState.chainId = chainId || "";
  walletState.connected = Boolean(walletState.address);
  renderWalletState();
}

function wireWallet() {
  const button = document.querySelector("#connect-wallet-button");
  button.addEventListener("click", async () => {
    try {
      await connectWallet();
    } catch (error) {
      document.querySelector("#wallet-status").textContent = "Connection failed";
      document.querySelector("#wallet-helper").textContent =
        error && error.message ? error.message : "Wallet connection was rejected.";
    }
  });

  if (!window.ethereum) {
    renderWalletState();
    return;
  }

  window.ethereum
    .request({ method: "eth_accounts" })
    .then(async (accounts) => {
      if (!accounts || !accounts[0]) {
        renderWalletState();
        return;
      }
      walletState.address = accounts[0];
      walletState.chainId = await window.ethereum.request({ method: "eth_chainId" });
      walletState.connected = true;
      renderWalletState();
    })
    .catch(() => renderWalletState());

  window.ethereum.on?.("accountsChanged", (accounts) => {
    walletState.address = accounts[0] || "";
    walletState.connected = Boolean(walletState.address);
    renderWalletState();
  });

  window.ethereum.on?.("chainChanged", (chainId) => {
    walletState.chainId = chainId;
    renderWalletState();
  });
}

function wireSubmissionKitForm() {
  const form = document.querySelector("#submission-kit-form");
  const resultBox = document.querySelector("#submission-kit-result");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    resultBox.innerHTML = `<p class="muted">Generating submission answers...</p>`;

    const body = Object.fromEntries(new FormData(form).entries());
    const result = await getJson("/api/submission-kit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    resultBox.innerHTML = `
      <p class="eyebrow">Submission kit</p>
      <strong>One-liner</strong>
      <p class="muted">${result.oneLiner}</p>
      <strong>Problem</strong>
      <p class="muted">${result.problem}</p>
      <strong>Solution</strong>
      <p class="muted">${result.solution}</p>
      <strong>Innovation</strong>
      <p class="muted">${result.innovation}</p>
      <strong>Stack</strong>
      <ul>${result.stack.map((item) => `<li>${item}</li>`).join("")}</ul>
      <strong>Future work</strong>
      <ul>${result.futureWork.map((item) => `<li>${item}</li>`).join("")}</ul>
    `;
  });
}

async function boot() {
  const dashboard = await getJson("/api/dashboard");
  document.querySelector("#hero-headline").textContent = dashboard.hero.headline;
  document.querySelector("#hero-subheadline").textContent = dashboard.hero.subheadline;

  renderNarrative(dashboard.narrative);
  renderStats(dashboard.stats);
  renderEscrowMetrics(dashboard.escrowMetrics);
  renderFeatures(dashboard.features);
  renderTimeline(dashboard.escrowTimeline);
  renderJudgeFaq(dashboard.judgeFaq);
  renderBounties(dashboard.bounties);
  renderLeaderboard(dashboard.leaderboard);
  renderSubmissions(dashboard.submissions);
  renderArchitecture(dashboard.architecture);
  renderWalletState();
  wireWallet();
  wireRevealAnimations();
  wireModal();
  wireBriefStudio();
  wireCreateBountyForm();
  wireSubmissionKitForm();
  wireSubmissionForm();
}

boot().catch((error) => {
  console.error(error);
  document.body.innerHTML = `<main style="padding:40px;font-family:sans-serif">Failed to load app.</main>`;
});
