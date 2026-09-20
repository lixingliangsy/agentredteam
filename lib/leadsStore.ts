import fs from 'fs'
import path from 'path'

export type Lead = {
  id: string
  email: string
  plan: 'free' | 'pro' | 'enterprise' | 'sales'
  source: string
  note?: string
  createdAt: string
  updatedAt: string
}

function resolveDataDir(): string {
  if (process.env.VERCEL) return '/tmp/agentredteam-leads'
  if (process.env.NODE_ENV === 'production') return '/tmp/agentredteam-leads'

  const candidates = [
    path.join(process.cwd(), 'data'),
    path.join(process.cwd(), '..', 'data'),
    path.join(process.cwd(), '..', '..', 'data'),
  ]
  for (const candidate of candidates) {
    const file = path.join(candidate, 'leads.json')
    if (fs.existsSync(file)) return candidate
  }
  return candidates[0]
}

const DATA_DIR = resolveDataDir()
const FILE = path.join(DATA_DIR, 'leads.json')

function ensure() {
  try {
    try { if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true }) } catch (e) { /* read-only FS (serverless): best effort */ }
    if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, '[]', 'utf-8')
  } catch (e) {
    console.warn('[leadsStore] ensure() failed:', (e as any)?.message)
  }
}

export function listLeads(): Lead[] {
  ensure()
  try {
    const raw = JSON.parse(fs.readFileSync(FILE, 'utf-8'))
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

export function saveLeads(rows: Lead[]) {
  ensure()
  try {
    try { fs.writeFileSync(FILE, JSON.stringify(rows, null, 2), 'utf-8') } catch (e) { /* read-only FS (serverless): best effort */ }
  } catch (e) {
    console.warn('[leadsStore] save failed:', (e as any)?.message)
  }
}

export function upsertLead(
  partial: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): Lead {
  const rows = listLeads()
  const now = new Date().toISOString()
  if (partial.id) {
    const i = rows.findIndex((r) => r.id === partial.id)
    if (i >= 0) {
      rows[i] = { ...rows[i], ...partial, updatedAt: now }
      saveLeads(rows)
      return rows[i]
    }
  }
  const existing = rows.find(
    (r) => r.email.toLowerCase() === partial.email.toLowerCase() && r.plan === partial.plan
  )
  if (existing) {
    existing.note = partial.note || existing.note
    existing.source = partial.source || existing.source
    existing.updatedAt = now
    saveLeads(rows)
    return existing
  }
  const row: Lead = {
    id: 'ld_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    email: partial.email,
    plan: partial.plan,
    source: partial.source,
    note: partial.note,
    createdAt: now,
    updatedAt: now,
  }
  rows.unshift(row)
  saveLeads(rows)
  void forwardLeadToWebhook(row)
  return row
}

export function deleteLead(id: string): boolean {
  const rows = listLeads()
  const next = rows.filter((r) => r.id !== id)
  if (next.length === rows.length) return false
  saveLeads(next)
  return true
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

async function forwardLeadToWebhook(lead: Lead) {
  const url = process.env.LEADS_WEBHOOK_URL
  if (!url) return
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...lead, product: 'agentredteam' }),
    })
  } catch (e) {
    console.warn('[leadsStore] webhook forward failed:', (e as any)?.message)
  }
}
