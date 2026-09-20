// pages/api/waffo-webhook.ts — agentredteam Waffo webhook receiver (PRODUCTION-HARDENED).
// 使用 @waffo/pancake-ts SDK 的 verifyWebhook 进行 RSA-SHA256 验签。
// Fail-closed: 无配置 → 401；签名错误 → 401；幂等性去重 + Umami 收入转发。
import type { NextApiRequest, NextApiResponse } from 'next'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { verifyWebhook } from '@waffo/pancake-ts'

export const config = { api: { bodyParser: false } }

const APP_SLUG = 'agentredteam'

const UMAMI_URL = (process.env.NEXT_PUBLIC_UMAMI_URL || '').replace(/\/$/, '')
const UMAMI_ID = process.env.NEXT_PUBLIC_UMAMI_ID

// Fail-closed: 必须配置至少一个 key 才能验签
const HAS_WEBHOOK_KEY =
  !!process.env.WAFFO_WEBHOOK_SECRET ||
  !!process.env.WAFFO_WEBHOOK_PROD_PUBLIC_KEY ||
  !!process.env.WAFFO_WEBHOOK_TEST_PUBLIC_KEY

const PURCHASE_EVENTS = new Set([
  'order.completed',
  'subscription.activated',
  'subscription.payment_succeeded',
  'OrderCompleted',
  'SubscriptionActivated',
  'SubscriptionPaymentSucceeded',
])

const REFUND_EVENTS = new Set([
  'refund.succeeded',
  'refund.failed',
  'RefundSucceeded',
  'RefundFailed',
])

function readRaw(req: NextApiRequest): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (chunk) => (data += chunk))
    req.on('end', () => resolve(data))
    req.on('error', reject)
  })
}

function getSignature(req: NextApiRequest): string | null {
  return (
    (req.headers['x-waffo-signature'] as string) ||
    (req.headers['waffo-signature'] as string) ||
    null
  )
}

const DELIVERY_LOG = path.join(process.cwd(), '.data/waffo-deliveries.jsonl')

function loadDeliveryKeys(): Set<string> {
  try {
    const lines = fs.existsSync(DELIVERY_LOG)
      ? fs.readFileSync(DELIVERY_LOG, 'utf-8').split('\n')
      : []
    const s = new Set<string>()
    for (const l of lines) {
      if (!l.trim()) continue
      try {
        const r = JSON.parse(l)
        if (r.eventId) s.add(r.eventId)
        if (r.orderId) s.add('order:' + r.orderId)
      } catch { /* skip */ }
    }
    return s
  } catch {
    return new Set()
  }
}

function isDuplicate(eventId?: string, orderId?: string): boolean {
  if (!eventId && !orderId) return false
  const seen = loadDeliveryKeys()
  if (eventId && seen.has(eventId)) return true
  if (orderId && seen.has('order:' + orderId)) return true
  return false
}

function recordDelivery(r: {
  eventId?: string
  orderId?: string
  type?: string
  amount?: string
  currency?: string
}) {
  try {
    const row = { ...r, ts: Date.now() }
    try { fs.appendFileSync(DELIVERY_LOG, JSON.stringify(row) + '\n') } catch (e) { /* read-only FS (serverless): best effort */ }
  } catch (e) {
    console.error('[waffo-webhook] delivery log write failed', e)
  }
}

async function forwardToUmami(p: {
  currency: string
  value: string
  transaction_id: string
  item_id: string
  item_name: string
}) {
  if (!UMAMI_ID || !UMAMI_URL) {
    console.warn('[waffo-webhook] UMAMI env not set; skipping purchase forward')
    return
  }
  const body = {
    payload: {
      website: UMAMI_ID,
      name: 'purchase',
      data: {
        currency: p.currency,
        value: p.value,
        transaction_id: p.transaction_id,
        item_id: p.item_id,
        item_name: p.item_name,
      },
      url: '/waffo-webhook',
      hostname: APP_SLUG,
    },
  }
  try {
    const res = await fetch(`${UMAMI_URL}/api/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!res.ok) {
      console.error(`[waffo-webhook] Umami send failed: ${res.status}`)
    }
  } catch (e) {
    console.error('[waffo-webhook] Umami send error', e)
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const raw = await readRaw(req)

  // Fail-closed: 无配置 → 401
  if (!HAS_WEBHOOK_KEY) {
    console.error('[waffo-webhook] no webhook key configured; failing closed (401).')
    return res.status(401).json({ error: 'Webhook verification not configured' })
  }

  const sig = getSignature(req)
  if (!sig) return res.status(401).end('Missing signature')

  // SDK 验签 (内置 PROD/TEST 公钥自动尝试)
  let event: any
  try {
    event = verifyWebhook(raw, sig)
  } catch {
    return res.status(401).end('Invalid signature')
  }

  const eventType: string = event?.eventType || ''
  const data: any = event?.data || {}

  // Refunds: log only, never forward
  if (REFUND_EVENTS.has(eventType)) {
    console.log(`[waffo-webhook] refund event (not forwarded): ${eventType}`, {
      orderId: data.orderId,
    })
    return res.status(200).json({ received: true, verified: true, kind: 'refund' })
  }

  // Revenue events → forward to Umami with dedup
  if (PURCHASE_EVENTS.has(eventType)) {
    const eventId = event?.id
    const orderId = data?.orderId
    if (isDuplicate(eventId, orderId)) {
      console.log('[waffo-webhook] duplicate delivery; skipping')
      return res.status(200).json({ received: true, verified: true, dup: true })
    }
    const currency = String(data?.currency || 'USD').toUpperCase()
    const value = String(data?.amount ?? 0)
    const transaction_id = orderId || eventId || `waffo_${Date.now()}`
    const item_name = data?.productName || APP_SLUG
    recordDelivery({ eventId, orderId, type: eventType, amount: value, currency })
    await forwardToUmami({ currency, value, transaction_id, item_id: APP_SLUG, item_name })
  }

  return res.status(200).json({ received: true, verified: true })
}
