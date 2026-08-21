import { randomUUID } from 'crypto'

// Agent red-team workflow (scope → attack → analyze → report).
export type StepId = 'scope' | 'attack' | 'analyze' | 'report'
export type RunStatus = 'running' | 'awaiting_confirm' | 'done' | 'failed'

export type RunState = {
  runId: string
  step: StepId
  inputs: Record<string, string>
  artifacts: Record<string, unknown>
  status: RunStatus
  pipelineId: string
  rulesetVersion?: string
  createdAt: string
  updatedAt: string
  error?: string
}

export const PIPELINE_ID = 'agentredteam-redteam-v1'

export const STEP_ORDER: StepId[] = ['scope', 'attack', 'analyze', 'report']

export const STEP_LABELS: Record<StepId, string> = {
  scope: 'Step 1/4 · Scope the agent',
  attack: 'Step 2/4 · Enumerate attack surface',
  analyze: 'Step 3/4 · Run red-team analysis',
  report: 'Step 4/4 · Threat report',
}

export function createRun(inputs: Record<string, string>, pipelineId: string): RunState {
  const now = new Date().toISOString()
  return {
    runId: randomUUID(),
    step: 'scope',
    inputs,
    artifacts: {},
    status: 'running',
    pipelineId,
    createdAt: now,
    updatedAt: now,
  }
}

export function assertTransition(from: StepId, to: StepId) {
  const i = STEP_ORDER.indexOf(from)
  const j = STEP_ORDER.indexOf(to)
  if (j !== i + 1) {
    throw new Error(`Invalid step transition: ${from} → ${to}`)
  }
}

export function advance(state: RunState, to: StepId): RunState {
  assertTransition(state.step, to)
  return { ...state, step: to, updatedAt: new Date().toISOString() }
}
