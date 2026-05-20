import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Sparkles } from 'lucide-react'
import SiteHeader from '@/components/layout/SiteHeader'
import SiteFooter from '@/components/layout/SiteFooter'
import { config } from '@/giggybank.config'

export const metadata: Metadata = {
  title: 'About',
  description: config.description,
}

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1 px-4 py-16">
        <div className="mx-auto max-w-3xl space-y-16">

          {/* Hero */}
          <div className="border-b border-zinc-200 pb-16 text-center">
            <h1 className="mb-6 text-4xl font-bold leading-tight tracking-tight text-slate-900">
              {config.name}
            </h1>
            <p className="mx-auto max-w-xl text-lg text-zinc-600">
              {config.description}
            </p>
          </div>

          {/* What is TBH */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900">What is {config.name}?</h2>
            <p className="leading-relaxed text-zinc-600">
              {config.name} is a Solana token themed around the {config.name} creature — the
              autism mascot and tiny chaos goblin famous for its viral YIPPEE! exclamation.
              The creature is the patron saint of genuine excitement.
            </p>
            <p className="leading-relaxed text-zinc-600">
              Hold{' '}
              <span className="font-semibold text-slate-900">${config.token.symbol}</span>, mint
              an Honorary PFP, and join the community.
            </p>
          </section>

          {/* Honorary PFP */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-2.5">
                <Sparkles size={20} className="text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Honorary PFP Mint</h2>
            </div>
            <p className="leading-relaxed text-zinc-600">
              Any holder can{' '}
              <Link href="/mint" className="font-medium text-green-600 underline underline-offset-2 hover:text-green-700">
                mint an Honorary PFP
              </Link>
              {' '}— an on-chain NFT that composites their own image with the {config.name}{' '}
              creature using AI-powered style transfer. Your image. Your style.
              Recognizably {config.name}.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                `Your image composited with the ${config.name} creature`,
                'AI-powered style transfer via Gemini',
                'Minted as an NFT to your Solana wallet',
                'Every honorary is unique — nobody else has yours',
              ].map((item) => (
                <div key={item} className="flex items-start gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-green-400" />
                  <span className="text-sm text-zinc-600">{item}</span>
                </div>
              ))}
            </div>
            <div className="pt-2">
              <Link
                href="/mint"
                className="inline-flex items-center gap-2 rounded-lg bg-green-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-600"
              >
                <Sparkles size={14} />
                Mint an Honorary
                <ArrowRight size={14} />
              </Link>
            </div>
          </section>

        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
