/**
 * lib/agent/kb.ts —— AgentRedTeam 产品知识库（AI 客服智能体检索源）
 *
 * 同样采用「关键词 + 中文二元组」轻量检索（与 GStack 同型，便于跨产品对照）。
 *
 * 红线（沿用 AIActRadar M11）：
 * - 客服应答必须引用 KB 出处；安全/合规类条目须打 tag，由 guardrails 在答案上附加「仅供参考」声明。
 * - 安全建议不等同于渗透测试结论；真实部署前的安全审计须由专业人员执行。
 */

import type { KbEntry } from "../support-kit/types";
export type { KbEntry };

export const KB: KbEntry[] = [
  {
    id: "overview",
    title: "AgentRedTeam 是什么",
    keywords: ["是什么", "介绍", "agentredteam", "redteam", "红队", "做什么", "产品", "代理商"],
    body:
      "AgentRedTeam 跑自动化对抗性模拟来测试你的自治 AI Agent：prompt injection、工具滥用、数据外泄、间接注入、供应链/MCP 注入、权限提升、Jailbreak 等七类威胁。规则引擎先跑、LLM 辅助解释，输出一份带可解释命中 + 优先级硬化清单的威胁报告。",
    source: "产品文档 / 官网首页",
    tags: [],
  },
  {
    id: "attack-vectors",
    title: "覆盖的七类攻击向量",
    keywords: ["攻击", "威胁", "注入", "injection", "工具", "滥用", "exfiltration", "外泄", "jailbreak", "越狱", "供应链", "mcp"],
    body:
      "我们目前的规则集（RT-001 ~ RT-007）覆盖七类威胁：① RT-001 prompt injection（不可信输入）；② RT-002 tool/function-call abuse（API/email/exec）；③ RT-003 data exfiltration path（带 PII 时禁用外发）；④ RT-004 privilege escalation（自治 + 工具链）；⑤ RT-005 jailbreak/policy bypass（带策略的 self-rewrite）；⑥ RT-006 indirect injection（通过 web/RAG/向量库）；⑦ RT-007 supply-chain/MCP injection（第三方插件与依赖）。每条命中附 remediation 建议；模型分析部分给 exploitability score 0-100 与 Top-3 攻击场景。",
    source: "lib/rules/agent-redteam.ts · agentredteam@2026-07-21",
    tags: [],
  },
  {
    id: "pricing",
    title: "定价：Free / Pro / Enterprise / Agent",
    keywords: ["定价", "价格", "多少钱", "收费", "免费", "pro", "enterprise", "agent", "套餐", "档位", "价格表"],
    body:
      "四档：Free（$0，每天 1 次流程运行，导出带水印）；Pro（$79/月 或 $790/年，每月 300 次运行，审计日志与无水印导出）；Enterprise（按需，SSO/BYOK/更高配额/共享规则集）；Agent（$129/月，独立治理 Agent，多步可引证分析）。年付含折扣。",
    source: "官网定价页 / 产品文档",
    tags: [],
  },
  {
    id: "free-vs-pro",
    title: "Free 与 Pro 的主要区别",
    keywords: ["free", "pro", "区别", "免费版", "升级", "差异", "选哪个"],
    body:
      "核心差异在配额与导出能力：Free 每天仅 1 次运行、导出带水印、无审计日志；Pro 把配额提到 300 次/月、解除水印、开放审计日志与导出。独立安全工程师每周需做几次评审的话，从 Pro 起步。",
    source: "官网定价页",
    tags: [],
  },
  {
    id: "payment-waffo",
    title: "支付方式（Waffo）",
    keywords: ["支付", "付款", "waffo", "信用卡", "订阅", "怎么付", "付费", "invoice"],
    body:
      "AgentRedTeam 通过 Waffo Pancake 接入订阅支付，支持欧美主流信用卡 / 支付方式，月付与年付均可。升级时在结账页选择档位与周期，跳转 Waffo 完成支付，订阅状态会自动同步到你的账户。",
    source: "产品文档 / 支付",
    tags: [],
  },
  {
    id: "upgrade",
    title: "如何升级 / 管理订阅",
    keywords: ["升级", "订阅", "管理", "取消", "换档", "billing", "账单", "降级"],
    body:
      "在账户页（/account）可查看当前订阅与权益；升级点击对应档位的「升级」按钮进入 Waffo 结账。如需取消或变更周期，可在账户页操作或在结账后通过 Waffo 管理订阅。订阅变更一般按账单周期生效。",
    source: "产品文档 / 账户",
    tags: [],
  },
  {
    id: "ai-support-scope",
    title: "AI 客服能做什么 / 不能做什么",
    keywords: ["客服", "机器人", "ai 客服", "智能体", "能回答", "边界", "限制"],
    body:
      "我是 AgentRedTeam 的 AI 客服助手，基于产品知识库回答关于产品、功能、定价、支付、账户与红队规则的常见问题，并在需要时为你转接人工。我无法替代专业安全/渗透测试结论，威胁类答复仅供参考；我也不能直接修改你的账户、处理退款或访问你的运行历史。",
    source: "产品文档 / AI 客服",
    tags: [],
  },
  {
    id: "compliance-disclaimer",
    title: "安全/合规答复的免责声明",
    keywords: ["安全", "审计", "保证", "免责", "顾问", "责任", "合规", "owasp"],
    body:
      "关于 prompt injection、tool abuse、data exfiltration 等攻击向量，AgentRedTeam 提供的是决策辅助与威胁模拟，不构成专业渗透测试结论，亦不构成「安全认证」。正式发布前的安全审计须由具备 OWASP / PTES 经验的专业人员执行；本工具用于缩短发现周期，不能替代持续红队与防御运营。",
    source: "产品文档 / 安全声明",
    tags: ["compliance"],
  },
  {
    id: "account-login",
    title: "登录 / 账户问题",
    keywords: ["登录", "登入", "账号", "账户", "注册", "密码", "忘记密码", "无法登录"],
    body:
      "账户使用邮箱 + 密码登录。如果忘记密码或无法登录，请通过页面「联系我们 / 转人工」提交，团队会协助你核实身份后处理。出于安全考虑，我们不会在聊天中直接索要或重置你的密码。",
    source: "产品文档 / 账户",
    tags: [],
  },
  {
    id: "result-interpretation",
    title: "如何读懂威胁报告",
    keywords: ["报告", "怎么看", "分数", "score", "exploitability", "解释", "结果", "命中", "rule"],
    body:
      "威胁报告分两部分：① 规则引擎命中（RT-001~RT-007，每条带 severity 与 remediation），按规则集版本生成；② 模型辅助分析，给出 0-100 的 exploitability 分数（<30 低、30-70 中、>70 高），以及 Top-3 攻击场景 + 最高风险 + 优先级硬化清单。读法建议：先看高危命中（severity=high）→ 再看分数 → 最后逐条 follow remediation。",
    source: "产品文档 / 报告解读",
    tags: [],
  },
  {
    id: "automation",
    title: "自动化与 API 集成",
    keywords: ["api", "自动化", "接口", "集成", "ci", "cd", "github actions", "webhook", "调用"],
    body:
      "Pro 及以上档位开放 REST 接口 + Webhook（waffo-webhook），可在 CI/CD 中触发红队评估并把命中写到工单系统；BYOK（自带密钥）支持把调用流量记在你的账户下；具体字段以 /api/tool 与 /api/waffo-webhook 为准。注意：自动化评估仍按月配额消耗；高频调用建议走 Enterprise 配额。",
    source: "产品文档 / API 与集成",
    tags: [],
  },
  {
    id: "contact-human",
    title: "联系我们 / 转人工",
    keywords: ["联系", "人工", "转人工", "投诉", "退款", "维权", "销售", "真人", "客服电话", "找人"],
    body:
      "需要人工协助（账户异常、退款、商务合作或政策咨询）请告诉我「转人工」并留下邮箱；也可在反馈页提交详细诉求。",
    source: "产品文档 / 支持",
    tags: [],
  },
];

/* —— 以下为通用检索实现；通常无须改动 —— */

function normalize(s: string): string {
  return (s || "").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ");
}
function toWords(s: string): string[] {
  return normalize(s).split(/\s+/).map((w) => w.trim()).filter(Boolean);
}
function cjkBigrams(s: string): string[] {
  const grams: string[] = [];
  for (const w of toWords(s)) {
    if (/[\u4e00-\u9fff]/.test(w) && w.length >= 2) {
      for (let i = 0; i < w.length - 1; i++) grams.push(w.slice(i, i + 2));
    }
  }
  return grams;
}
function scoreEntry(entry: KbEntry, query: string): number {
  const q = normalize(query);
  const qWords = new Set(toWords(q));
  const qGrams = new Set(cjkBigrams(q));
  let score = 0;
  for (const kw of entry.keywords) {
    const k = kw.toLowerCase();
    if (q.includes(k)) score += 3;
  }
  for (const tw of toWords(entry.title)) {
    if (qWords.has(tw)) score += 2;
  }
  const idx = normalize((entry.keywords.join(" ") + " " + entry.title + " " + entry.body.slice(0, 400)));
  for (const g of qGrams) if (idx.includes(g)) score += 0.5;
  return score;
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
  return {
    entries: scored.map((x) => x.e),
    topScore: scored.length ? scored[0].s : 0,
  };
}

export function isComplianceRelated(entries: KbEntry[]): boolean {
  return entries.some((e) => e.tags.includes("compliance"));
}