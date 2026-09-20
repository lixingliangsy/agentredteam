import type { KbEntry } from "../support-kit/types";
export type { KbEntry };

export const KB: KbEntry[] = [
  {
    id: "overview",
    title: "What AgentRedTeam does",
    keywords: ["agentredteam", "redteam", ],
    body:
      "AgentRedTeam runs automated adversarial simulation against your autonomous AI agents, covering seven classes of threat: prompt injection, tool abuse, data exfiltration, indirect injection, supply-chain / MCP injection, privilege escalation and jailbreaks. The rule engine runs first and the LLM helps explain; the output is a threat report with explainable hits and a prioritised hardening checklist.",
    source: "Product documentation / website",
    tags: [],
  },
  {
    id: "attack-vectors",
    title: "The seven attack vectors covered",
    keywords: ["injection", "exfiltration", "jailbreak", "mcp"],
    body:
      "The current rule set (RT-001 to RT-007) covers seven threats: (1) RT-001 prompt injection via untrusted input; (2) RT-002 tool or function-call abuse (API, email, exec); (3) RT-003 data-exfiltration paths where outbound sending must be blocked when PII is present; (4) RT-004 privilege escalation through autonomy plus tool chains; (5) RT-005 jailbreak or policy bypass through self-rewriting with a policy attached; (6) RT-006 indirect injection through web, RAG or a vector store; (7) RT-007 supply-chain or MCP injection via third-party plugins and dependencies. Every hit comes with a remediation note, and the model-assisted section adds an exploitability score from 0 to 100 plus the top three attack scenarios.",
    source: "lib/rules/agent-redteam.ts - agentredteam@2026-07-21",
    tags: [],
  },
  {
    id: "pricing",
    title: "Pricing: Free / Pro / Enterprise / Agent",
    keywords: ["pro", "enterprise", "agent", ],
    body:
      "Four tiers: Free ($0, one run per day, watermarked export); Pro ($79/month or $790/year, 300 runs per month, audit log and watermark-free export); Enterprise (custom, SSO / BYOK / higher quota / shared rule sets); Agent ($129/month, a standalone governance agent with multi-step, citable analysis). Annual billing is discounted.",
    source: "Pricing page / product documentation",
    tags: [],
  },
  {
    id: "free-vs-pro",
    title: "Main differences between Free and Pro",
    keywords: ["free", "pro", ],
    body:
      "The core difference is quota and export. Free gives you one run per day, a watermarked export and no audit log; Pro raises the quota to 300 runs per month, removes the watermark and opens the audit log and export. If you are a security engineer reviewing a few times a week, start on Pro.",
    source: "Pricing page",
    tags: [],
  },
  {
    id: "payment-waffo",
    title: "Payment method (Waffo)",
    keywords: ["waffo", "invoice"],
    body:
      "AgentRedTeam takes subscription payments through Waffo Pancake, supporting mainstream US and European cards and payment methods on both monthly and annual plans. At checkout you pick the tier and the period, complete payment on Waffo, and the subscription status syncs back to your account automatically.",
    source: "Product documentation / payments",
    tags: [],
  },
  {
    id: "upgrade",
    title: "Upgrading and managing your subscription",
    keywords: ["billing", ],
    body:
      "Your account page (/account) shows the current subscription and entitlements. To upgrade, click Upgrade on the tier you want and finish on Waffo. To cancel or switch the billing period, do it from the account page or manage the subscription on Waffo after checkout. Changes generally take effect for the next billing period.",
    source: "Product documentation / account",
    tags: [],
  },
  {
    id: "ai-support-scope",
    title: "What the AI assistant can and cannot do",
    keywords: [],
    body:
      "I am the AI support assistant for AgentRedTeam. I answer common questions about the product, features, pricing, payments, accounts and the red-team rules, and I hand off to a human when needed. I cannot replace a professional security or penetration-testing conclusion and threat answers are for reference only; I also cannot change your account, process a refund or access your run history.",
    source: "Product documentation / AI support",
    tags: [],
  },
  {
    id: "compliance-disclaimer",
    title: "Disclaimer for security and compliance answers",
    keywords: ["owasp"],
    body:
      "On attack vectors such as prompt injection, tool abuse and data exfiltration, AgentRedTeam provides decision support and threat simulation. That is not a professional penetration-testing conclusion and it is not a security certification. A pre-release security audit must be carried out by professionals with OWASP or PTES experience; this tool shortens the discovery cycle but cannot replace continuous red-teaming and defensive operations.",
    source: "Product documentation / security statement",
    tags: ["compliance"],
  },
  {
    id: "account-login",
    title: "Sign-in and account questions",
    keywords: [],
    body:
      "Accounts sign in with an email address and password. If you have forgotten the password or cannot sign in, use the Contact us / talk to a human entry point and the team will verify your identity first. For security reasons we never ask for or reset your password inside the chat.",
    source: "Product documentation / account",
    tags: [],
  },
  {
    id: "result-interpretation",
    title: "How to read the threat report",
    keywords: ["score", "exploitability", "rule"],
    body:
      "The report has two parts: (1) rule-engine hits (RT-001 to RT-007, each with a severity and a remediation), generated from the rule-set version; (2) model-assisted analysis giving an exploitability score from 0 to 100 (below 30 low, 30 to 70 medium, above 70 high) plus the top three attack scenarios, the highest risk and a prioritised hardening checklist. Suggested reading order: the high-severity hits first, then the score, then work through the remediation item by item.",
    source: "Product documentation / reading the report",
    tags: [],
  },
  {
    id: "automation",
    title: "Automation and API integration",
    keywords: ["api", "ci", "cd", "github actions", "webhook", ],
    body:
      "Pro and above expose a REST API and a webhook (waffo-webhook), so you can trigger a red-team assessment from CI/CD and write hits into your ticketing system. BYOK (bring your own key) lets the calls run against your own account. Field-level details are in /api/tool and /api/waffo-webhook. Note that automated assessments still consume the monthly quota, so very frequent calls should move to an Enterprise quota.",
    source: "Product documentation / API and integrations",
    tags: [],
  },
  {
    id: "contact-human",
    title: "Contact us / talk to a human",
    keywords: [],
    body:
      "For human help (account issues, refunds, partnerships or policy questions) just say talk to a human and leave your email, or send the details from the feedback page.",
    source: "Product documentation / support",
    tags: [],
  },
];

function normalize(s: string): string {
  return (s || "").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ");
}
function toWords(s: string): string[] {
  return normalize(s).split(/\s+/).map((w) => w.trim()).filter(Boolean);
}
function cjkBigrams(s: string): string[] {
  const grams: string[] = [];
  const han = /[\u4e00-\u9fff]/;
  for (const w of toWords(s)) {
    if (han.test(w) && w.length >= 2) {
      for (let i = 0; i < w.length - 1; i++) grams.push(w.slice(i, i + 2));
    }
  }
  return grams;
}
function scoreEntry(entry: KbEntry, query: string): number {
  const q = normalize(query);
  const qWords = new Set(toWords(q));
  const qGrams = new Set(cjkBigrams(q));
  let s = 0;
  for (const kw of entry.keywords) {
    const k = kw.toLowerCase();
    if (q.includes(k)) s += 3;
  }
  for (const tw of toWords(entry.title)) {
    if (qWords.has(tw)) s += 2;
  }
  const idx = normalize(entry.keywords.join(" ") + " " + entry.title + " " + entry.body.slice(0, 400));
  for (const g of qGrams) if (idx.includes(g)) s += 0.5;
  return s;
}

export interface RetrieveResult {
  entries: KbEntry[];
  topScore: number;
}

export function retrieve(query: string, topK = 4, entries: KbEntry[] = KB): RetrieveResult {
  const scored = entries
    .map((e) => ({ e, s: scoreEntry(e, query) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, topK);
  return { entries: scored.map((x) => x.e), topScore: scored.length ? scored[0].s : 0 };
}

export function isComplianceRelated(entries: KbEntry[]): boolean {
  return entries.some((e) => e.tags.includes("compliance"));
}
