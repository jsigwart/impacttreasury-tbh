import Link from 'next/link'
import { ArrowRight, Sparkles } from 'lucide-react'
import SiteHeader from '@/components/layout/SiteHeader'
import SiteFooter from '@/components/layout/SiteFooter'
import { config } from '@/giggybank.config'

export default function LandingPage() {
  const treasuryConfigured = !config.treasury.wallet.startsWith('REPLACE_ME')

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <SiteHeader />

      {/* Hero */}
      <section className="border-b border-gray-200 px-4 py-24 text-center">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-6 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl md:text-6xl">
            {config.name}
          </h1>
          <p className="mx-auto mb-10 max-w-xl text-lg text-gray-600">
            {config.tagline}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href={config.token.jupiterSwapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-lg bg-green-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-green-600"
            >
              Trade {config.token.symbol}
              <ArrowRight size={16} />
            </a>
            <Link
              href="/mint"
              className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-semibold text-slate-900 transition-colors hover:border-gray-400 hover:bg-gray-50"
            >
              Mint an Honorary
            </Link>
          </div>
          <div className="mt-6">
            <a
              href={`https://solscan.io/token/${config.token.address}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block font-mono text-sm text-gray-500 break-all transition-colors hover:text-green-500"
            >
              {config.token.address}
            </a>
          </div>
        </div>
      </section>

      {/* Honorary PFP */}
      <section className="border-b border-gray-200 px-4 py-20">
        <div className="mx-auto max-w-4xl">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:items-center">
            <div>
              <span className="mb-4 inline-block rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
                Honorary PFP Mint
              </span>
              <h2 className="mb-4 text-2xl font-bold text-slate-900">
                Mint the culture.
              </h2>
              <p className="mb-6 leading-relaxed text-gray-600">
                Any holder can mint an Honorary PFP — an on-chain NFT that composites
                their own image with the {config.name} creature. Your image. Your style.
                Recognizably {config.name}.
              </p>
              <Link
                href="/mint"
                className="inline-flex items-center gap-2 rounded-lg bg-green-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-600"
              >
                <Sparkles size={14} />
                Mint an Honorary
              </Link>
            </div>
            <div className="space-y-3">
              {[
                `Your image composited with the ${config.name} creature`,
                'Minted as an NFT directly to your Solana wallet',
                'AI-powered style transfer via Gemini',
                'Every honorary is unique — nobody else has yours',
              ].map((item) => (
                <div key={item} className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-green-500" />
                  <span className="text-sm text-gray-600">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Treasury CTA — hidden until treasury wallet is configured */}
      {treasuryConfigured && (
        <section className="border-b border-gray-200 bg-gray-50 px-4 py-16 text-center">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-500">
            Public Treasury Wallet
          </p>
          <p className="mb-4 text-lg font-mono text-gray-600 break-all max-w-xl mx-auto">
            {config.treasury.wallet}
          </p>
          {config.treasury.solscanUrl && (
            <a
              href={config.treasury.solscanUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-green-500 transition-colors hover:text-green-600"
            >
              Verify treasury on Solscan <ArrowRight size={14} />
            </a>
          )}
        </section>
      )}

      <SiteFooter />
    </div>
  )
}
