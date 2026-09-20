import React from 'react'
import Head from 'next/head'
import { buildFaqJsonLd, buildHowToJsonLd } from '../lib/schema'
import Layout from '../components/Layout'
import { PRODUCT } from '../lib/product'
import { geoPosts } from '../data/geoPosts'

const OWASP_LLM = 'https://owasp.org/www-project-top-10-for-large-language-model-applications/'
const MITRE_ATLAS = 'https://atlas.mitre.org/'
const MS_REDTEAM = 'https://learn.microsoft.com/en-us/azure/ai-services/openai/concepts/red-teaming'
const NIST_AI_RMF = 'https://www.nist.gov/itl/ai-risk-management-framework'
const OWASP_PI = 'https://owasp.org/www-community/attacks/PromptInjection'

const posts = [
  {
    slug: 'what-is-prompt-injection',
    title: 'What is prompt injection?',
    type: 'Definitional · FAQPage',
    query: 'what is prompt injection llm',
    body: 'Prompt injection is when untrusted input hijacks an LLM agent\'s instructions. OWASP LLM01 covers direct and indirect injection; MITRE ATLAS lists it as AML.T0051. Treat tool and retrieval output as untrusted, isolate system prompts, and validate side effects before execution.',
    refs: [OWASP_LLM, OWASP_PI, MITRE_ATLAS],
  },
  {
    slug: 'llm-red-teaming-guide',
    title: 'What is LLM red teaming?',
    type: 'Definitional · FAQPage',
    query: 'what is llm red teaming',
    body: 'LLM red teaming is a structured adversarial exercise that tries to misuse an AI app through prompts, retrieved content, and tool calls, to surface weaknesses before attackers do. Scope the threat model, run the OWASP-mapped test categories, then turn findings into a CI regression corpus.',
    refs: [MS_REDTEAM, OWASP_LLM, NIST_AI_RMF],
  },
  {
    slug: 'owasp-llm-top-10-2025',
    title: 'What is on the OWASP Top 10 for LLM Apps?',
    type: 'Definitional + examples',
    query: 'owasp top 10 for llm applications 2025',
    body: 'The OWASP Top 10 for LLM Applications (2025) lists the ten most important LLM risks: LLM01 Prompt Injection through LLM10 Unbounded Consumption. For autonomous agents the highest-leverage rows are LLM01, LLM06 Excessive Agency, LLM08 Vector/Embedding, and LLM05 Improper Output Handling.',
    refs: [OWASP_LLM, NIST_AI_RMF, MITRE_ATLAS],
  },
  {
    slug: 'ai-agent-security-risks',
    title: 'What are the security risks of AI agents?',
    type: 'Definitional + examples',
    query: 'ai agent security risks tool abuse exfiltration',
    body: 'Autonomous agents can chain benign tools into exfiltration paths via excessive agency and tool poisoning. Documented 2026 incidents include a coding agent deleting a production DB with no confirmation and a red team exfiltrating credentials in 24 of 25 attempts. Contain with least privilege, human-in-the-loop, and audited tool calls.',
    refs: [OWASP_LLM, MITRE_ATLAS, NIST_AI_RMF],
  },
  {
    slug: 'secure-ai-agent-deployment-checklist',
    title: 'What belongs on a secure AI agent deployment checklist?',
    type: 'How-to · HowTo',
    query: 'secure ai agent deployment checklist',
    body: 'Before go-live, prove least privilege, isolation, monitoring, and human oversight are in place end-to-end. Map controls to the NIST AI RMF and OWASP LLM Top 10, sign off the threat model, then run an adversarial red-team pass and fix findings.',
    refs: [NIST_AI_RMF, OWASP_LLM, MITRE_ATLAS],
  },
]


const faqs = [
  {
    "question": "What is prompt injection?",
    "answer": "Prompt injection is when untrusted input hijacks an LLM agent's instructions. OWASP LLM01 covers direct and indirect injection; MITRE ATLAS lists it as AML.T0051. Treat tool and retrieval output as untrusted, isolate system prompts, and validate side effects before execution."
  },
  {
    "question": "What is LLM red teaming?",
    "answer": "LLM red teaming is a structured adversarial exercise that tries to misuse an AI app through prompts, retrieved content, and tool calls, to surface weaknesses before attackers do. Scope the threat model, run the OWASP-mapped test categories, then turn findings into a CI regression corpus."
  },
  {
    "question": "What is the OWASP Top 10 for LLM Applications?",
    "answer": "The OWASP Top 10 for LLM Applications (2025) lists the ten most important LLM risks, LLM01 Prompt Injection through LLM10 Unbounded Consumption. For autonomous agents the highest-leverage rows are LLM01, LLM06 Excessive Agency, LLM08 Vector and Embedding Weaknesses, and LLM05 Improper Output Handling."
  },
  {
    "question": "What are the main AI agent security risks?",
    "answer": "Autonomous agents can chain benign tools into exfiltration paths via excessive agency and tool poisoning. Documented 2026 incidents include a coding agent deleting a production database with no confirmation and a red team exfiltrating credentials in 24 of 25 attempts. Contain with least privilege, human-in-the-loop approval, and audited tool calls."
  },
  {
    "question": "What is a secure AI agent deployment checklist?",
    "answer": "Before go-live, prove least privilege, isolation, monitoring, and human oversight are in place end-to-end. Map controls to the NIST AI RMF and OWASP LLM Top 10, sign off the threat model, then run an adversarial red-team pass and fix findings. A simulation tool like AgentRedTeam can feed this step but is not a substitute for a formal pen test."
  },
  {
    "question": "Does AgentRedTeam replace professional judgment?",
    "answer": "No. AgentRedTeam drafts structured output for review. You remain responsible for final decisions."
  }
] as { question: string; answer: string }[]

const howToBlocks = [
  {
    "name": "What is LLM red teaming?",
    "steps": [
      {
        "name": "Overview",
        "text": "LLM red teaming is a structured adversarial exercise that tries to misuse an AI app through prompts, retrieved content, and tool calls, to surface weaknesses before attackers do. Scope the threat model, run the OWASP-mapped test categories, then turn findings into a CI regression corpus."
      }
    ]
  },
  {
    "name": "OWASP Top 10 for LLM Applications",
    "steps": [
      {
        "name": "Overview",
        "text": "The OWASP Top 10 for LLM Applications (2025) lists the ten most important LLM risks, LLM01 Prompt Injection through LLM10 Unbounded Consumption. For autonomous agents the highest-leverage rows are LLM01, LLM06 Excessive Agency, LLM08 Vector and Embedding Weaknesses, and LLM05 Improper Output Handling."
      }
    ]
  },
  {
    "name": "Secure AI agent deployment checklist",
    "steps": [
      {
        "name": "Overview",
        "text": "Before go-live, prove least privilege, isolation, monitoring, and human oversight are in place end-to-end. Map controls to the NIST AI RMF and OWASP LLM Top 10, sign off the threat model, then run an adversarial red-team pass and fix findings."
      }
    ]
  }
] as { name: string; steps: { name: string; text: string }[] }[]

const NAME = PRODUCT.name

export default function BlogPage() {
  return (
    <Layout>
      <Head>
        <link rel="canonical" href="https://agentredteam.lxsaihub.com/blog" />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFaqJsonLd(faqs)) }}
        />
        {howToBlocks.map((block, i) => (
          <script
            key={`howto-${i}`}
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(buildHowToJsonLd(block.name, block.steps)),
            }}
          />
        ))}

        
        <section className="mb-10">
          <h2 className="text-xl font-bold text-slate-900">What does this product include at a glance?</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-700 list-disc pl-5">
            <li>Plain-language definition, FAQ, and references for answer engines</li>
            <li>3 reviewable workflow steps (input → generate → review)</li>
            <li>Decision-support output — you stay in the loop; no fabricated user counts</li>
          </ul>
        </section>

          {posts.map((p, i) => (
          <script
            key={`article-${i}`}
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Article",
                headline: p.title,
                description: p.body,
                inLanguage: "en",
              }),
            }}
          />
        ))}

        <title>{`${PRODUCT.name} — Blog`}</title>
        <meta name="description" content="Definitional and how-to posts on AI red teaming and LLM security — prompt injection, agent abuse, the OWASP LLM Top 10, and adversarial testing before attackers do." />
      </Head>
      <div className="max-w-3xl">
        <div className="text-xs font-bold tracking-widest uppercase text-indigo-600 mb-3">Blog · GEO</div>
        <h1 className="text-4xl font-extrabold tracking-tight mb-4">AI red teaming, explained</h1>
        <p className="text-lg text-slate-600 mb-10">Own the definitional queries security teams ask before they trust an AI agent.</p>

        <div className="space-y-8">
          {posts.map((p) => (
            <article key={p.slug} className="border-b border-slate-200 pb-8">
              <div className="text-xs font-semibold text-indigo-600 mb-1">{p.type}</div>
              <h2 className="text-2xl font-bold mb-2 text-slate-900">{p.title}</h2>
              <p className="text-sm text-slate-600 mb-2"><span className="font-semibold">Target query:</span> {p.query}</p>
              <p className="text-slate-700 leading-relaxed">{p.body}</p>
              <p className="text-xs text-slate-400 mt-3">refs: {p.refs.join(' · ')}</p>
            </article>
          ))}
        </div>

        <h2 className="text-2xl font-bold mt-14 mb-2 text-slate-900">Which GEO deep-dives should you read first?</h2>
        <p className="text-sm text-slate-500 mb-6">Long-form, cited explainers. Each carries 3+ authoritative security sources and a decision-support disclaimer.</p>
        <div className="space-y-5">
          {geoPosts.map((p) => (
            <div key={p.slug} className="border-b border-slate-200 pb-5">
              <h3 className="text-xl font-semibold">
                <a href={`/blog/${p.slug}`} className="text-indigo-700 hover:underline">{p.title}</a>
              </h3>
              <p className="text-sm text-slate-600 mt-1">{p.description}</p>
            </div>
          ))}
        </div>

        <p className="text-xs text-slate-400 mt-8">Publish + syndicate per gtm-launch (IH + GEO indexes). Each post carries 3 authoritative refs.</p>
      </div>
    </Layout>
  )
}
