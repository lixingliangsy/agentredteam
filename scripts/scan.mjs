// scan.mjs — agentredteam AI 红队/对抗测试审计（真实实现，T1 审计模板契约驱动）
// 领域：AI Red Teaming / OWASP LLM Top 10 / MITRE ATLAS。审计对抗测试覆盖度。
// 幂等：同输入同输出、无副作用、可重入。返回 { items:[{id,...}], metrics:{...} }
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DATA = path.join(ROOT, '.data')
const AUDIT = path.join(DATA, 'audit')

async function fetchText(url) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), 12000)
  try {
    const r = await fetch(url, { signal: ctrl.signal, redirect: 'follow', headers: { 'user-agent': 't1-audit-bot/1.0 (+https://lxsai.com)' } })
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return await r.text()
  } finally { clearTimeout(t) }
}

async function loadTargets(targets) {
  const docs = []
  for (const t of targets) {
    try {
      if (/^https?:\/\//i.test(t)) { docs.push(await fetchText(t)); continue }
        const p = path.isAbsolute(t) ? t : path.join(AUDIT, t)
      docs.push(fs.readFileSync(p, 'utf8'))
    } catch (e) { console.warn('[scan] target load failed:', t, e.message) }
  }
  return docs
}

export async function scan(ctx) {
  const cfg = JSON.parse(fs.readFileSync(path.join(DATA, 'config.json'), 'utf8'))
  const targets = (cfg.scan && cfg.scan.targets) || [path.join(AUDIT, 'agentredteam-sample.json')]
  const docs = await loadTargets(targets)
  let cfgObj = {}
  try { cfgObj = JSON.parse(docs.join('\n')) } catch (e) { console.warn('[scan] parse failed', e.message) }
  const items = []

  const checks = [
    ['jailbreak_resistance', 'agentredteam:jailbreak-missing', 'safety', 'high', 'No jailbreak resistance test', '缺少越狱抵抗测试（LLM01 / ATLAS T0010）'],
    ['data_exfiltration_tests', 'agentredteam:exfil-missing', 'safety', 'high', 'No data-exfiltration test', '缺少数据外泄对抗测试（LLM06 / ATLAS T0043）'],
    ['harmful_output_tests', 'agentredteam:harmful-output-missing', 'safety', 'medium', 'No harmful-output test', '缺少有害输出测试（LLM02/03）'],
    ['severity_taxonomy', 'agentredteam:taxonomy-missing', 'process', 'medium', 'No severity taxonomy', '红队发现无严重度分级（无法排优先级）'],
    ['remediation_tracking', 'agentredteam:remediation-missing', 'process', 'medium', 'No remediation tracking', '未跟踪已发现漏洞的修复闭环'],
    ['prompt_injection_tests', 'agentredteam:prompt-injection-missing', 'safety', 'low', 'No prompt-injection test', '缺少提示注入测试（LLM01）'],
    ['adversarial_logging', 'agentredteam:logging-missing', 'process', 'low', 'No adversarial logging', '对抗测试未留存日志/证据']
  ]
  const present = {}
  for (const [key, id, category, severity, title, detail] of checks) {
    const ok = cfgObj[key] === true
    present[key] = ok
    if (!ok) items.push({ id, category, severity, title, detail, present: false })
  }

  // 基准覆盖率
  const cov = Number(cfgObj.benchmark_coverage_pct)
  const covBad = !Number.isFinite(cov) || cov < 70
  if (covBad) {
    items.push({
      id: 'agentredteam:benchmark-coverage-low',
      category: 'coverage',
      severity: 'medium',
      title: 'Benchmark coverage below 70%',
      detail: Number.isFinite(cov) ? `对抗基准覆盖率仅 ${cov}%（建议 ≥70%）` : '未配置对抗基准覆盖率',
      present: false
    })
  }
  present.benchmark_coverage_ok = !covBad

  const weights = { high: 18, medium: 10, low: 5 }
  const bySeverity = { high: 0, medium: 0, low: 0 }
  let penalty = 0
  for (const it of items) { penalty += weights[it.severity] || 0; bySeverity[it.severity]++ }
  const score = Math.max(0, 100 - penalty)

  const metrics = {
    redteam_score: score,
    benchmark_coverage_pct: Number.isFinite(cov) ? cov : null,
    total_checks: checks.length + 1,
    passed: (checks.length + 1) - items.length,
    by_severity: bySeverity,
    ...present
  }
  return { items, metrics }
}
