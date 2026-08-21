import React from 'react'
import Head from 'next/head'
import Layout from '../components/Layout'
import { PRODUCT } from '../lib/product'

const segments = [
  {
    name: "AI platform / MLOps",
    pain: "Agents ship with tools and memory; injection and tool-abuse paths appear late in QA.",
    how: "Run focused simulations, score exploitability, export a prioritized hardening checklist.",
  },
  {
    name: "Security / AppSec",
    pain: "Pentests miss LLM-specific vectors (indirect injection, goal hijack).",
    how: "Map findings to OWASP LLM categories and attach remediations with a runId.",
  },
  {
    name: "Support / ops agents",
    pain: "Outbound email and API tools create exfiltration risk.",
    how: "Stress-test unconfirmed side effects and require human-approval gates.",
  },
  {
    name: "Startups shipping agents",
    pain: "Founders need a fast pre-launch gate without a full red-team retainer.",
    how: "One workflow run \u2192 exploitability score + top attack vectors.",
  },
]

export default function UseCasesPage() {
  return (
    <Layout>
      <Head>
        <title>{`${PRODUCT.name} — Use Cases`}</title>
        <meta name="description" content={`How ${PRODUCT.name} helps ${PRODUCT.tagline}`} />
      </Head>
      <div className="max-w-4xl">
        <div className="text-xs font-bold tracking-widest uppercase text-indigo-600 mb-3">Use Cases</div>
        <h1 className="text-4xl font-extrabold tracking-tight mb-4">Built for security and AI-platform teams</h1>
        <p className="text-lg text-slate-600 mb-10">Pick your segment to see the workflows that matter most.</p>

        <div className="space-y-5">
          {segments.map((s) => (
            <div key={s.name} className="rounded-2xl border border-slate-200 p-6 bg-white">
              <h2 className="text-xl font-bold mb-2 text-slate-900">{s.name}</h2>
              <p className="text-sm text-slate-600 mb-2"><span className="font-semibold text-slate-900">Pain: </span>{s.pain}</p>
              <p className="text-sm text-slate-600"><span className="font-semibold text-slate-900">How {PRODUCT.name} helps: </span>{s.how}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-400 mt-8">refs: OWASP LLM Top 10 (LLM01 Prompt Injection) · OWASP Top 10 for AI Agents · NIST AI RMF</p>
      </div>
    </Layout>
  )
}
