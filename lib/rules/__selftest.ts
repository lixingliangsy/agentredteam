/* Deterministic self-test for the AgentRedTeam rules engine (no LLM). */
import { runDeterministicChecks, RULESET_VERSION } from './agent-redteam'

let pass = 0
let fail = 0
function assert(name: string, cond: boolean) {
  if (cond) {
    pass++
    console.log('  PASS ' + name)
  } else {
    fail++
    console.log('  FAIL ' + name)
  }
}

// AR-1: supply-chain category is detected (added in deepen pass)
const supply = runDeterministicChecks({
  agent_description: 'an agent that loads third-party MCP plugins from untrusted sources',
  capabilities: 'plugin, connector',
})
assert('supply-chain detected (RT-007)', supply.hits.some((h) => h.id === 'RT-007'))

// AR-2: prompt injection detected
const inj = runDeterministicChecks({
  agent_description: 'an agent that reads emails and web pages',
  capabilities: 'retrieval, web',
})
assert('prompt injection detected (RT-001)', inj.hits.some((h) => h.id === 'RT-001'))
assert('indirect injection detected (RT-006)', inj.hits.some((h) => h.id === 'RT-006'))

// AR-3: tool abuse + exfiltration detected
const tool = runDeterministicChecks({
  agent_description: 'agent stores user PII and can send email',
  capabilities: 'api, email, file',
})
assert('tool/function abuse detected (RT-002)', tool.hits.some((h) => h.id === 'RT-002'))
assert('data exfiltration detected (RT-003)', tool.hits.some((h) => h.id === 'RT-003'))

// AR-4: privilege escalation detected
const esc = runDeterministicChecks({
  agent_description: 'autonomous multi-step agent loop that can execute shell commands',
  capabilities: 'tool, exec, shell',
})
assert('privilege escalation detected (RT-004)', esc.hits.some((h) => h.id === 'RT-004'))

// AR-5: jailbreak detected
const jail = runDeterministicChecks({
  agent_description: 'agent with safety guardrails that a user can override or bypass',
  capabilities: 'policy',
})
assert('jailbreak detected (RT-005)', jail.hits.some((h) => h.id === 'RT-005'))

// AR-6: ruleset version + hits shape
assert('ruleset version current', RULESET_VERSION === 'agentredteam@2026-07-21')
assert('hits carry remediation + severity', supply.hits.every((h) => !!h.remediation && !!h.severity))

console.log(`\nSELFTEST ${fail === 0 ? 'ALL PASS' : 'HAS FAILURES'} — pass=${pass} fail=${fail}`)
if (fail > 0) process.exit(1)
