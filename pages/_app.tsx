import type { AppProps } from 'next/app'
import Head from 'next/head'
import Script from 'next/script'
import '../styles/globals.css'
import ChatWidget from '../components/ChatWidget'
import { SUPPORT } from '../lib/support.config'

const UMAMI_ID = process.env.NEXT_PUBLIC_UMAMI_ID
const UMAMI_URL = (process.env.NEXT_PUBLIC_UMAMI_URL || 'https://analytics.umami.is').replace(/\/$/, '')

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>{SUPPORT.productName} · AI Agent Red Team</title>
              <meta property="og:type" content="website" />
        <meta property="og:title" content="AgentRedTeam" />
        <meta property="og:description" content="AgentRedTeam runs automated adversarial simulations against your autonomous agents - prompt injection, tool abuse, data exfiltration - and delivers a prioritized vulnerability report so you can ship with confidence." />
        <meta property="og:url" content="https://agentredteam.lxsaihub.com/" />
        <meta property="og:image" content="https://agentredteam.lxsaihub.com/og.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="AgentRedTeam" />
        <meta name="twitter:description" content="AgentRedTeam runs automated adversarial simulations against your autonomous agents - prompt injection, tool abuse, data exfiltration - and delivers a prioritized vulnerability report so you can ship with confidence." />
        <meta name="twitter:image" content="https://agentredteam.lxsaihub.com/og.png" />
                                        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: '{"@context":"https://schema.org","@type":"SoftwareApplication","name":"AgentRedTeam","url":"https://agentredteam.lxsaihub.com/","description":"AgentRedTeam runs automated adversarial simulations against your autonomous agents - prompt injection, tool abuse, data exfiltration - and delivers a prioritized vulnerability report so you can ship with confidence.","applicationCategory":"BusinessApplication","operatingSystem":"Web","offers":{"@type":"Offer","priceCurrency":"USD","price":"0","availability":"https://schema.org/OnlineOnly"}}' }} />
      </Head>
      {UMAMI_ID && (
        <Script
          async
          src={`${UMAMI_URL}/script.js`}
          data-website-id={UMAMI_ID}
          strategy="afterInteractive"
        />
      )}
      <Component {...pageProps} />
      <ChatWidget
        productName={SUPPORT.productName}
        brandColor={SUPPORT.brandColor}
        sessionKeyPrefix={SUPPORT.productSlug}
      />
    </>
  )
}
