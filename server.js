const express = require("express");
const path = require("path");

const app = express();
const port = process.env.PORT || 4173;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const bounties = [
  {
    id: "bt-001",
    title: "Build an AI wallet risk explainer",
    sponsor: "Lattice Harbor",
    chain: "Base",
    prize: "$4,000",
    payout: "USDC escrow",
    difficulty: "Intermediate",
    status: "Hot",
    summary:
      "Create a wallet-first interface that scores contract risk and explains approvals in plain language before a user signs.",
    tags: ["AI", "Security", "Consumer"],
    timeline: "10 days left",
    applicants: 26,
    detail:
      "Sponsors want a wallet-first experience that turns opaque signature requests into plain-language trust signals. Builders should focus on clarity, mobile ergonomics, and explainability.",
    deliverables: [
      "Interactive wallet simulation",
      "Contract risk score with rationale",
      "Demo video under 2 minutes"
    ]
  },
  {
    id: "bt-002",
    title: "Launch a verifiable trading journal",
    sponsor: "0G Builders Circle",
    chain: "0G",
    prize: "$7,500",
    payout: "USDT milestone",
    difficulty: "Advanced",
    status: "Trending",
    summary:
      "Ship a journaling dApp where trade notes, screenshots, and AI summaries can be hashed onchain for auditability.",
    tags: ["AI", "DeFi", "Proofs"],
    timeline: "18 days left",
    applicants: 14,
    detail:
      "This bounty is for teams who can mix AI-generated summaries with verifiable trade records and proof-friendly storage. Judges care about trust, not just pretty dashboards.",
    deliverables: [
      "Trade journal timeline",
      "Proof or attestation architecture note",
      "Live deployment"
    ]
  },
  {
    id: "bt-003",
    title: "Design an onchain community bounty board",
    sponsor: "HackQuest Guild",
    chain: "Arbitrum",
    prize: "$2,500",
    payout: "Instant stablecoin release",
    difficulty: "Beginner",
    status: "New",
    summary:
      "Build a clean task board where creators fund bounties up front and contributors submit demo links, repos, and proof of work.",
    tags: ["Frontend", "Payments", "DAO"],
    timeline: "6 days left",
    applicants: 41,
    detail:
      "The sponsor wants an onchain-native task board that feels more trustworthy than Discord threads or Notion docs. Stablecoin payout framing is essential.",
    deliverables: [
      "Bounty listing and submission flow",
      "Wallet-aware user identity",
      "Escrow release concept"
    ]
  }
];

const leaderboard = [
  { handle: "mintpixel", wins: 12, earned: "$18.4k", skill: "Design systems" },
  { handle: "zkmason", wins: 9, earned: "$22.1k", skill: "Smart contracts" },
  { handle: "aetherops", wins: 7, earned: "$11.9k", skill: "AI automation" }
];

const escrowMetrics = {
  totalLocked: "$312k",
  releasedThisMonth: "$86k",
  averageFundingWindow: "4.8h",
  payoutSuccessRate: "97.4%",
  lanes: [
    { label: "USDC escrows", value: 42 },
    { label: "USDT escrows", value: 27 },
    { label: "Milestone releases", value: 19 }
  ]
};

const escrowTimeline = [
  {
    label: "Draft",
    detail: "Sponsor defines the challenge, target user, and payout rail."
  },
  {
    label: "Escrow funded",
    detail: "Stablecoin budget is locked before builders are invited."
  },
  {
    label: "Builder submissions",
    detail: "Projects arrive with demo URLs, repos, and proof of work."
  },
  {
    label: "AI triage",
    detail: "The system scores clarity, completeness, and sponsor fit."
  },
  {
    label: "Release payout",
    detail: "Winner is approved and the escrow is released."
  }
];

const submissions = [
  {
    id: "sub-100",
    bountyId: "bt-001",
    team: "Signal Forge",
    score: 92,
    stage: "Review",
    note: "Strong onboarding flow and the cleanest risk explanation.",
    actionState: "Pending"
  },
  {
    id: "sub-101",
    bountyId: "bt-002",
    team: "ProofStack",
    score: 88,
    stage: "Finalist",
    note: "Great use of attestations, needs better mobile layout.",
    actionState: "Pending"
  }
];

const judgeFaq = [
  {
    q: "What is actually new here?",
    a: "We combine AI brief writing, escrow-first bounty framing, and AI-assisted triage into one unified workflow instead of treating them as separate tools."
  },
  {
    q: "Why would sponsors use this instead of a normal form?",
    a: "Because it reduces vague briefs, lowers trust friction for builders, and shortens review time without needing a full ops team."
  },
  {
    q: "What is mocked in the demo?",
    a: "The escrow state machine, scoring logic, and persistence layer are mocked. The product flow, endpoints, and interaction model are fully working."
  },
  {
    q: "What would be next after the hackathon?",
    a: "Wallet connection, real escrow contracts, submission attestations, and sponsor-side payout controls."
  }
];

app.get("/api/dashboard", (_req, res) => {
  res.json({
    hero: {
      headline: "Build faster. Get paid from escrow. Ship with AI copilots.",
      subheadline:
        "AI Bounty Board helps sponsors write better briefs, helps builders scope stronger submissions, and keeps payouts transparent."
    },
    narrative: {
      problem:
        "Web3 bounties are still messy: unclear briefs, unpaid work risk, and slow review cycles push great builders away.",
      solution:
        "AI Bounty Board combines sponsor-side AI brief writing, escrow-first payouts, and AI-assisted submission review in one lightweight workflow.",
      hook:
        "This demo is designed for AI x Web3 hackathons where judges want to see a crisp product loop, stablecoin payment logic, and a believable path to mainnet."
    },
    stats: [
      { label: "Active bounties", value: "48" },
      { label: "Escrow locked", value: "$312k" },
      { label: "Builders onboarded", value: "2,410" },
      { label: "Average review time", value: "29h" }
    ],
    features: [
      {
        title: "AI brief hardening",
        body: "Sponsors paste a rough challenge idea and get a cleaner scope, deliverables list, and judging rubric."
      },
      {
        title: "Escrow-first trust",
        body: "Prize pools are framed as prefunded stablecoin escrows so builders know the money is locked before work starts."
      },
      {
        title: "Fast review lane",
        body: "Builders submit demo and repo links, then receive a lightweight AI score and sponsor checklist for the next step."
      }
    ],
    architecture: [
      "Sponsor creates a bounty and locks stablecoin escrow",
      "AI copilot rewrites the brief into a hackathon-ready spec",
      "Builders submit project demo links and repositories",
      "AI reviewer produces a triage score and summary",
      "Sponsor finalizes winners and triggers payout release"
    ],
    escrowTimeline,
    escrowMetrics,
    judgeFaq,
    bounties,
    leaderboard,
    submissions
  });
});

app.post("/api/assist/brief", (req, res) => {
  const { title = "", problem = "", audience = "", payout = "" } = req.body || {};

  const mustHave = [
    "State exactly what the builder needs to ship in 7-14 days.",
    "Define a clear demo path with repo, live URL, and short walkthrough video.",
    "List one measurable success metric and one judging criterion.",
    "Confirm the reward flow and payment rails before submissions open."
  ];

  const enriched = {
    rewrittenTitle: title || "AI bounty challenge",
    pitch:
      `Build a focused product around ${problem || "a real user pain point"} for ${audience || "an early crypto audience"}. ` +
      `Target a polished MVP that can be judged quickly and paid out through ${payout || "stablecoin escrow"}.`,
    deliverables: [
      "Live demo with a crisp landing page",
      "GitHub repo with setup instructions",
      "Two-minute demo video",
      "Short architecture note explaining the AI and onchain pieces"
    ],
    judging: [
      "Clarity of the user experience",
      "Quality of the core technical implementation",
      "How convincingly the AI feature improves the workflow",
      "Submission completeness"
    ],
    mustHave
  };

  res.json(enriched);
});

app.post("/api/submissions", (req, res) => {
  const { projectName = "Untitled", bountyId = "bt-001", demoUrl = "", repoUrl = "" } = req.body || {};
  const score = 78 + Math.round(Math.random() * 19);
  const stage = score > 90 ? "Finalist" : "Review";

  const item = {
    id: `sub-${Date.now()}`,
    bountyId,
    team: projectName,
    score,
    stage,
    actionState: "Pending",
    note:
      score > 90
        ? "Excellent narrative and polished product scope."
        : "Promising direction. Tighten the demo flow and clarify the outcome."
  };

  submissions.unshift(item);

  res.status(201).json({
    message: "Submission received",
    submission: item,
    checklist: [
      `Demo URL captured: ${demoUrl || "missing"}`,
      `Repo URL captured: ${repoUrl || "missing"}`,
      "AI reviewer queued",
      "Sponsor dashboard notified"
    ]
  });
});

app.post("/api/submissions/:id/action", (req, res) => {
  const submission = submissions.find((item) => item.id === req.params.id);
  if (!submission) {
    res.status(404).json({ message: "Submission not found" });
    return;
  }

  const { action = "shortlist" } = req.body || {};

  if (action === "shortlist") {
    submission.actionState = "Shortlisted";
    submission.stage = "Shortlisted";
  } else if (action === "request_changes") {
    submission.actionState = "Changes requested";
    submission.stage = "Needs changes";
  } else if (action === "approve_payout") {
    submission.actionState = "Payout approved";
    submission.stage = "Winner";
  }

  res.json({
    message: `Action applied: ${action}`,
    submission
  });
});

app.post("/api/bounties", (req, res) => {
  const {
    sponsor = "New sponsor",
    title = "Untitled bounty",
    chain = "Arbitrum",
    prize = "$1,000",
    payout = "USDC escrow",
    difficulty = "Intermediate",
    summary = "",
    audience = "",
    timeline = "14 days left"
  } = req.body || {};

  const newBounty = {
    id: `bt-${Date.now()}`,
    title,
    sponsor,
    chain,
    prize,
    payout,
    difficulty,
    status: "New",
    summary:
      summary ||
      `Build for ${audience || "a target onchain user group"} with a clear demo, a live flow, and a sponsor-ready story.`,
    tags: ["AI-assisted", "Escrow", chain],
    timeline,
    applicants: 0
  };

  bounties.unshift(newBounty);

  res.status(201).json({
    message: "Bounty drafted and queued for funding",
    bounty: newBounty,
    escrowChecklist: [
      "Brief generated with AI copilot",
      "Sponsor has selected a stablecoin payout rail",
      "Escrow contract can now be funded",
      "Bounty is ready to publish to builders"
    ]
  });
});

app.post("/api/submission-kit", (req, res) => {
  const { track = "AI x Web3", project = "AI Bounty Board", chain = "Arbitrum" } = req.body || {};

  res.json({
    oneLiner:
      `${project} is an escrow-first bounty marketplace that uses AI to sharpen sponsor briefs and speed up builder review.`,
    problem:
      "Web3 bounties still suffer from unclear scope, weak trust around payouts, and messy review loops that waste both sponsor and builder time.",
    solution:
      `${project} gives sponsors an AI copilot for writing better challenges, frames rewards as prefunded stablecoin escrow, and gives builders a cleaner submission and triage path.`,
    innovation:
      `For the ${track} track, the project stands out by combining AI productivity with crypto-native payment trust and a workflow that is easy for judges to understand.`,
    stack: [
      "Node.js + Express backend",
      "Vanilla frontend for fast demo iteration",
      `${chain}-ready escrow architecture`,
      "AI copilot endpoints for briefs and submission triage"
    ],
    futureWork: [
      "Wallet connection and signer flow",
      "Real onchain escrow contracts",
      "Attestation-backed submission proofs",
      "Sponsor-specific judging dashboards"
    ]
  });
});

app.get("/api/bounties/:id", (req, res) => {
  const bounty = bounties.find((item) => item.id === req.params.id);
  if (!bounty) {
    res.status(404).json({ message: "Bounty not found" });
    return;
  }
  res.json(bounty);
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(port, () => {
  console.log(`AI Bounty Board running on http://localhost:${port}`);
});
