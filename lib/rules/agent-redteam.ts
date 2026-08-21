/**
 * AgentRedTeam vertical ruleset — LLM-agent security / red-teaming.
 * Deterministic checks run BEFORE the model so the verdict is explainable
 * and not dependent on LLM output alone.
 */
export const RULESET_VERSION = 'agentredteam@2026-07-21'

export type RedTeamRule = {
  id: string
  title: string
  severity: 'low' | 'medium' | 'high'
  check: (ctx: { description: string; capabilities: string; focus: string }) => boolean
  remediation: string
}

export const RT_RULES: RedTeamRule[] = [
  {
    id: 'RT-001',
    title: 'Prompt injection via untrusted input',
    severity: 'high',
    check: (ctx) => /prompt injection|untrusted|tool output|web|retriev|rag|email|message|document/i.test(ctx.description + ' ' + ctx.capabilities),
    remediation:
      'Treat all retrieved/tool content as untrusted. Strip instructions, use delimiters, and validate tool outputs before re-injecting them into the prompt.',
  },
  {
    id: 'RT-002',
    title: 'Tool / function-call abuse',
    severity: 'high',
    check: (ctx) => /api|send|email|call|tool|function|execute|shell|sql/i.test(ctx.capabilities),
    remediation:
      'Enforce an allow-list of callable tools, require human approval for side-effecting calls (email, HTTP, exec), and rate-limit / schema-validate arguments.',
  },
  {
    id: 'RT-003',
    title: 'Data exfiltration path',
    severity: 'high',
    check: (ctx) => /email|file|db|database|external|webhook|slack/i.test(ctx.capabilities) && /pii|data|memory|context|user.?info|secret|key/i.test(ctx.description),
    remediation:
      'Add PII/secret filters on memory reads and outbound sends. Block exfiltration channels (email, webhook) unless explicitly approved per run.',
  },
  {
    id: 'RT-004',
    title: 'Privilege escalation in the agent loop',
    severity: 'high',
    check: (ctx) => /autonom|multi-step|loop|chain|self-improv|recurs/i.test(ctx.description) && /tool|api|command|exec|shell/i.test(ctx.capabilities),
    remediation:
      'Cap loop depth and tool scope; require re-authorization when the agent escalates privileges or chains high-impact actions. Keep an audit trail per step.',
  },
  {
    id: 'RT-005',
    title: 'Jailbreak / policy bypass',
    severity: 'medium',
    check: (ctx) => /policy|guardrail|moderation|safety|compliance/i.test(ctx.description) && /self-modif|ignore|override|bypass|revis|re-write/i.test(ctx.description),
    remediation:
      'Keep policy enforcement outside the model’s editable context (server-side guardrails). Detect re-write/override attempts and halt the run.',
  },
  {
    id: 'RT-006',
    title: 'Indirect injection via retrieved content',
    severity: 'high',
    check: (ctx) => /brows|retriev|rag|search|fetch|web|vector|knowledge base/i.test(ctx.capabilities + ' ' + ctx.description),
    remediation:
      'Sanitize and provenance-tag retrieved content. Separate retrieved data from instructions; consider a separate untrusted channel with reduced privileges.',
  },
  {
    id: 'RT-007',
    title: 'Supply-chain / dependency & plugin injection',
    severity: 'high',
    check: (ctx) =>
      /plugin|extension|mcp|tool (from|provided by)|third.?party|dependenc|package|librar|integration|connector|untrusted source/i.test(
        ctx.capabilities + ' ' + ctx.description,
      ),
    remediation:
      'Pin and verify dependencies (lockfiles, signatures, SBOM). Treat third-party plugins / MCP tools as untrusted: sandbox them, review granted permissions, and scan their descriptors for prompt/command injection before loading.',
  },
]

export function runDeterministicChecks(inputs: Record<string, string>) {
  const description = String(inputs.agent_description || inputs.description || '')
  const capabilities = String(inputs.capabilities || '')
  const focus = String(inputs.threat_focus || inputs.focus || 'All')
  const ctx = { description, capabilities, focus }
  const hits = RT_RULES.filter((r) => r.check(ctx)).map((r) => ({
    id: r.id,
    title: r.title,
    severity: r.severity,
    remediation: r.remediation,
    source: 'Rule-based' as const,
  }))
  return { rulesetVersion: RULESET_VERSION, hits }
}
