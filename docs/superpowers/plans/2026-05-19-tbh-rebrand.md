# TBH Rebrand Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebrand the codebase from `GiggyBank` / `ImpactTreasury` to a standalone `TBH` project per `docs/superpowers/specs/2026-05-19-tbh-rebrand-design.md`.

**Architecture:** Mechanical sweep + targeted page deletions + config-driven copy. No new features. Repo identity becomes `tbh-pfp`; the codebase no longer presents itself as a reusable "framework."

**Tech Stack:** Next.js 16, TypeScript, Tailwind CSS, Solana Web3, Postgres.

**Note on environment:** This plan operates on `main` directly in `/Users/j/projects/tbh-pfp` (the repo was created as a fresh clone-and-push from `impacttreasury-giggybank`; no worktree is needed). The `upstream` git remote points at `impacttreasury-giggybank` and is preserved.

**Verification approach:** This codebase has no test suite. Each task uses `npm run build` (TypeScript + Next.js compile) as the equivalent of "run the test." Grep sweeps confirm string-level changes. A final manual dev server browse is the smoke test.

---

## Task 1: Baseline

**Goal:** Confirm clean working tree, install deps, baseline build passes before changing anything.

**Files:** none

- [ ] **Step 1: Verify clean working tree**

Run: `git status`
Expected: `nothing to commit, working tree clean` (the spec was committed in the previous step)

- [ ] **Step 2: Install deps**

Run: `npm install`
Expected: Installs without errors. If `package-lock.json` updates, that's fine — leave it for now (we'll regenerate it at the end after the package rename).

- [ ] **Step 3: Baseline build**

Run: `npm run build`
Expected: Build succeeds. If it fails, STOP — the baseline must be green before changes.

- [ ] **Step 4: Record baseline grep counts**

Run: `grep -rcl "giggybank\|GiggyBank" src/ docs/ *.md package.json .env.example 2>/dev/null | wc -l`
Note the count. Final verification expects this to drop substantially.

No commit — this is just verification.

---

## Task 2: Remove links to deleted pages from nav + footer + homepage

**Goal:** Strip all references to `/framework` and `/whitepaper` so the pages can be deleted safely in Task 3.

**Files:**
- Modify: `src/components/layout/SiteHeader.tsx` — remove Whitepaper nav links (desktop and mobile)
- Modify: `src/components/layout/SiteFooter.tsx` — remove Whitepaper + Framework from Explore list, remove the bottom-bar "First live deployment of ImpactTreasury" line and its `/framework` link
- Modify: `src/app/page.tsx` — remove the "Read the full whitepaper" link block

- [ ] **Step 1: Verify the links exist (baseline check)**

Run:
```bash
grep -n "/whitepaper\|/framework" src/components/layout/SiteHeader.tsx src/components/layout/SiteFooter.tsx src/app/page.tsx
```
Expected: Hits in all three files (header has 2 hits, footer has 3, homepage has 1).

- [ ] **Step 2: Update `src/components/layout/SiteHeader.tsx`**

Remove the Whitepaper `<Link>` blocks from both the desktop nav (around line 24-29) and the mobile menu (around line 60-66). After the edit, the desktop nav contains only the Mint link and the Get button; the mobile menu contains only the Mint link and the Get button.

Edit — desktop nav block to delete:
```tsx
          <Link
            href="/whitepaper"
            className={`text-sm transition-colors ${pathname === '/whitepaper' ? 'font-semibold text-green-600' : 'text-gray-600 hover:text-slate-900'}`}
          >
            Whitepaper
          </Link>
```

Edit — mobile nav block to delete:
```tsx
            <Link
              href="/whitepaper"
              onClick={() => setMenuOpen(false)}
              className={`text-sm transition-colors ${pathname === '/whitepaper' ? 'font-semibold text-green-600' : 'text-gray-600 hover:text-slate-900'}`}
            >
              Whitepaper
            </Link>
```

- [ ] **Step 3: Update `src/components/layout/SiteFooter.tsx` — Explore list**

In the Explore `<ul>` (around lines 32-52), remove the `<li>` containing the Whitepaper link and the `<li>` containing the Framework link. After the edit, the Explore list contains only the Mint and About `<li>` elements.

- [ ] **Step 4: Update `src/components/layout/SiteFooter.tsx` — bottom bar**

Replace the bottom-bar `<p>` element (lines 156-163) with a simpler tagline-driven line. Replace this block:

```tsx
          <p className="text-xs text-gray-500">
            The first live deployment of{' '}
            <Link href="/framework" className="text-gray-600 transition-colors hover:text-slate-900">
              ImpactTreasury
            </Link>
            {' '}&mdash; turning token fees into real-world impact.
          </p>
```

With:

```tsx
          <p className="text-xs text-gray-500">
            {config.tagline}
          </p>
```

(The Bags-link / "Powered by Bags.fm" anchor next to it stays for now — it's updated in Task 7.)

- [ ] **Step 5: Update `src/app/page.tsx` — remove whitepaper link in "The loop" section**

Delete the `<div className="mt-6">` block containing `<Link href="/whitepaper">` (around lines 215-222). The "The loop" section ends with the flywheel cards; no "Read the full whitepaper" link remains.

```tsx
          <div className="mt-6">
            <Link
              href="/whitepaper"
              className="text-sm text-green-600 transition-colors hover:text-green-700"
            >
              Read the full whitepaper →
            </Link>
          </div>
```

- [ ] **Step 6: Verify no remaining link references**

Run:
```bash
grep -n "/whitepaper\|/framework" src/components/layout/SiteHeader.tsx src/components/layout/SiteFooter.tsx src/app/page.tsx
```
Expected: No matches.

- [ ] **Step 7: Build**

Run: `npm run build`
Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add src/components/layout/SiteHeader.tsx src/components/layout/SiteFooter.tsx src/app/page.tsx
git commit -m "$(cat <<'EOF'
ui: remove nav/footer/homepage links to /framework and /whitepaper

Prepares for deletion of the framework and whitepaper pages by clearing
all internal links to them.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 3: Delete `/framework` and `/whitepaper` page directories

**Goal:** Remove the unused page directories now that no internal links reference them.

**Files:**
- Delete: `src/app/framework/` (entire directory)
- Delete: `src/app/whitepaper/` (entire directory)

- [ ] **Step 1: Confirm no other references**

Run:
```bash
grep -rn "/whitepaper\|/framework" src/ 2>/dev/null
```
Expected: No matches. (If any survive, fix them before continuing.)

- [ ] **Step 2: Delete the directories**

Run:
```bash
rm -rf src/app/framework src/app/whitepaper
```

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add -A src/app/framework src/app/whitepaper
git commit -m "$(cat <<'EOF'
chore: delete /framework and /whitepaper pages

Removed as part of stripping the ImpactTreasury framework framing from
the codebase — TBH is a standalone project, not a framework deployment.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 4: Simplify `/about` page

**Goal:** Reduce `/about` from 261 lines to a focused TBH-themed page covering: hero, "What is TBH?", and the Honorary PFP Mint description.

**Files:**
- Modify: `src/app/about/page.tsx` — replace with simplified version below

- [ ] **Step 1: Verify current state**

Run:
```bash
grep -n "team.lockupMonths\|GiggyBank\|ImpactTreasury\|High-Tip Drops" src/app/about/page.tsx
```
Expected: Multiple matches (these are what we're removing).

- [ ] **Step 2: Replace file contents**

Replace the entire contents of `src/app/about/page.tsx` with:

```tsx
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
```

- [ ] **Step 3: Verify no stale references remain**

Run:
```bash
grep -n "team.lockupMonths\|GiggyBank\|ImpactTreasury\|High-Tip Drops\|gig worker" src/app/about/page.tsx
```
Expected: No matches.

- [ ] **Step 4: Build**

Run: `npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app/about/page.tsx
git commit -m "$(cat <<'EOF'
ui: simplify /about page for TBH

Reduces /about from 261 lines to ~95. Removes impact-themed sections
(Two types of drops, The loop, Transparency commitment, Built on
ImpactTreasury, Join the movement CTA). Rewrites "What is GiggyBank?"
to "What is TBH?".

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 5: Rewrite homepage

**Goal:** Strip impact framing from homepage; keep hero (config-driven), Honorary PFP section (lightly rewritten), and conditional Treasury CTA. Drop TikTok, hackathon tweet, "How it works" pipeline, Bags-specific UI.

**Files:**
- Modify: `src/app/page.tsx` — replace with rewritten version below

- [ ] **Step 1: Replace file contents**

Replace the entire contents of `src/app/page.tsx` with:

```tsx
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
```

- [ ] **Step 2: Verify expected sections removed**

Run:
```bash
grep -n "TikTokEmbed\|Tweet\|Bags App Genesis\|High-Tip Drops\|How High Tips\|whitepaper" src/app/page.tsx
```
Expected: No matches.

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/app/page.tsx
git commit -m "$(cat <<'EOF'
ui: rewrite homepage for TBH

Replaces impact-themed homepage with a focused TBH landing: config-driven
hero (name + tagline), Honorary PFP section, and a conditionally-rendered
Treasury CTA that hides until treasury.wallet is configured.

Drops: Bags hackathon pills, TikTok embed, hackathon tweet, "How High
Tips are funded" 3-step pipeline, "Read the full whitepaper" link.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 6: Delete `TikTokEmbed` component

**Goal:** Remove the now-unused TikTok embed component.

**Files:**
- Delete: `src/components/TikTokEmbed.tsx`

- [ ] **Step 1: Confirm no consumers**

Run:
```bash
grep -rn "TikTokEmbed" src/ 2>/dev/null
```
Expected: Only the component's own file (if the previous tasks were done correctly).

- [ ] **Step 2: Delete the file**

Run:
```bash
rm src/components/TikTokEmbed.tsx
```

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add -A src/components/TikTokEmbed.tsx
git commit -m "$(cat <<'EOF'
chore: delete unused TikTokEmbed component

Component was only used on the homepage and was removed in the homepage
rewrite.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 7: Type changes + config field migration + SiteFooter Bags→pump.fun

**Goal:** Update `ProjectConfig` type and all consumers atomically. Removes `cause` and `team` fields, renames `bagsUrl` → `pumpFunUrl`, updates `SiteFooter.tsx` to use the new field, and updates the giggybank config file to match the new shape.

**Files:**
- Modify: `src/types/index.ts` — drop `cause` and `team`, rename `bagsUrl` to `pumpFunUrl`
- Modify: `src/giggybank.config.ts` — drop `cause` and `team` properties, rename `bagsUrl` → `pumpFunUrl` (value stays giggybank for now — TBH values come in Task 9)
- Modify: `src/components/layout/SiteFooter.tsx` — three Bags.fm references → pump.fun

- [ ] **Step 1: Update `src/types/index.ts`**

Replace the file contents with:

```ts
export interface ProjectConfig {
  name: string
  tagline: string
  description: string
  token: {
    symbol: string
    address: string
    pumpFunUrl: string
    jupiterSwapUrl: string
    dexScreenerUrl: string
  }
  treasury: {
    wallet: string
    solscanUrl: string
  }
  theme: {
    accentColor: string
  }
  social: {
    twitter: string
    telegram: string
    tiktok: string
  }
  appStoreUrl: string
  mint: {
    priceUsd: number
    collectionName: string
    description: string
    creatorWallet?: string
    mintFeeSol?: number
  }
}
```

- [ ] **Step 2: Update `src/giggybank.config.ts`**

Edit the file to:
- Rename `bagsUrl:` to `pumpFunUrl:` (keep the same URL value for now — we update values in Task 9)
- Remove the `cause: 'gig-worker High-Tip Drops',` property line
- Remove the `team: { lockupMonths: 12 },` property block

After the edit, the file contents are:

```ts
import type { ProjectConfig } from '@/types'

/**
 * GiggyBank project configuration.
 * To create a new impact project: fork, update these values, deploy.
 * All branding, token, treasury, social links, and copy are driven from here.
 */
export const config: ProjectConfig = {
  name: 'GiggyBank',
  tagline: 'High-Tip Drops for gig workers.',
  description:
    'GiggyBank is the first live deployment of ImpactTreasury — a reusable framework for turning token fees into transparent real-world impact campaigns.',
  token: {
    symbol: 'GIGGYBANK',
    address: 'GefTGjFnJGW9PM93Ycb5RrHKiH1gPbz2Szag1mLBBAGS',
    pumpFunUrl: 'https://bags.fm/GefTGjFnJGW9PM93Ycb5RrHKiH1gPbz2Szag1mLBBAGS',
    jupiterSwapUrl: 'https://jup.ag/swap?sell=So11111111111111111111111111111111111111112&buy=GefTGjFnJGW9PM93Ycb5RrHKiH1gPbz2Szag1mLBBAGS',
    dexScreenerUrl: 'https://dexscreener.com/solana/GefTGjFnJGW9PM93Ycb5RrHKiH1gPbz2Szag1mLBBAGS',
  },
  treasury: {
    wallet: '2FCwMoEYKFVe93FNMApYtwCEdCboCPEYnS5JSjvw6kRZ',
    solscanUrl: 'https://solscan.io/account/2FCwMoEYKFVe93FNMApYtwCEdCboCPEYnS5JSjvw6kRZ',
  },
  theme: {
    accentColor: '#4ade80',
  },
  social: {
    twitter: 'https://x.com/jsigwart',
    telegram: '',
    tiktok: 'https://www.tiktok.com/@giggybankapp',
  },
  appStoreUrl: 'https://apps.apple.com/app/giggybank/PLACEHOLDER',
  mint: {
    priceUsd: 6.7,
    collectionName: 'GiggyBank Honoraries',
    description: 'An honorary PFP minted with $GIGGYBANK — combining the GiggyBank mascot with your uploaded image.',
    creatorWallet: '75pLB2gn9QeGHYiyYHmCbdjH2rVRZzijD4qZsz5BDBLq',
    mintFeeSol: 0.02,
  },
}
```

(Note: the `pumpFunUrl` value still contains a `bags.fm` URL — that's intentional for now. Task 9 swaps in the real pump.fun TBH URL.)

- [ ] **Step 3: Update `src/components/layout/SiteFooter.tsx` — three Bags spots**

Three edits in the file:

(a) Resources list item — replace `config.token.bagsUrl` with `config.token.pumpFunUrl` and change the visible text:

```tsx
              <li>
                <a
                  href={config.token.bagsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-gray-600 transition-colors hover:text-slate-900"
                >
                  Bags.fm
                  <span className="text-gray-400">↗</span>
                </a>
              </li>
```

becomes:

```tsx
              <li>
                <a
                  href={config.token.pumpFunUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-gray-600 transition-colors hover:text-slate-900"
                >
                  pump.fun
                  <span className="text-gray-400">↗</span>
                </a>
              </li>
```

(b) Bottom-bar "Powered by Bags.fm" anchor — update both href and text:

```tsx
          <a
            href={config.token.bagsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap text-xs text-gray-500 transition-colors hover:text-slate-900"
          >
            Powered by Bags.fm
          </a>
```

becomes:

```tsx
          <a
            href={config.token.pumpFunUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap text-xs text-gray-500 transition-colors hover:text-slate-900"
          >
            Powered by pump.fun
          </a>
```

- [ ] **Step 4: Verify type + consumer consistency**

Run:
```bash
grep -rn "bagsUrl\|config\.cause\|config\.team" src/ 2>/dev/null
```
Expected: No matches.

- [ ] **Step 5: Build**

Run: `npm run build`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/types/index.ts src/giggybank.config.ts src/components/layout/SiteFooter.tsx
git commit -m "$(cat <<'EOF'
refactor: rename token.bagsUrl to pumpFunUrl; drop unused cause/team

TBH is on pump.fun, not Bags. Renames the field across the type, the
config, and the SiteFooter consumers. Also removes unused fields (cause,
team.lockupMonths) that were only consumed by deleted pages.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 8: SiteFooter cleanup — Discord, GitHub URL

**Goal:** Remove the hardcoded giggybank Discord invite and update the hardcoded GitHub URL.

**Files:**
- Modify: `src/components/layout/SiteFooter.tsx`

- [ ] **Step 1: Remove the hardcoded Discord `<li>` block**

Delete this `<li>` element from the Connect list (around lines 87-97):

```tsx
              <li>
                <a
                  href="https://discord.gg/mqDHNccZxr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-gray-600 transition-colors hover:text-slate-900"
                >
                  Discord
                  <span className="text-gray-400">↗</span>
                </a>
              </li>
```

(Keeping the Twitter and TikTok `<li>` blocks that are conditionally rendered from config — those become live again when `config.social.*` values are populated.)

- [ ] **Step 2: Update the GitHub URL**

Replace `https://github.com/jsigwart/impacttreasury-giggybank` with `https://github.com/jsigwart/impacttreasury-tbh` in the GitHub `<a>` element's `href`.

- [ ] **Step 3: Verify**

Run:
```bash
grep -n "discord.gg\|impacttreasury-giggybank" src/components/layout/SiteFooter.tsx
```
Expected: No matches.

- [ ] **Step 4: Build**

Run: `npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/layout/SiteFooter.tsx
git commit -m "$(cat <<'EOF'
ui: remove giggybank Discord link; point GitHub link at TBH repo

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 9: Rename config file + populate TBH values + update all imports

**Goal:** Rename `src/giggybank.config.ts` to `src/tbh.config.ts`, populate it with TBH values, and update all import paths.

**Files:**
- Rename: `src/giggybank.config.ts` → `src/tbh.config.ts` (via `git mv` to preserve history)
- Modify: `src/tbh.config.ts` — replace contents with TBH values
- Modify (import path only): `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/about/page.tsx`, `src/app/mint/page.tsx`, `src/components/layout/SiteHeader.tsx`, `src/components/layout/SiteFooter.tsx`, `src/lib/solana.ts`

- [ ] **Step 1: List files importing the old path**

Run:
```bash
grep -rln "@/giggybank.config" src/ 2>/dev/null
```
Expected: 7 files (the ones listed above). Note the actual count.

- [ ] **Step 2: Rename the config file**

Run:
```bash
git mv src/giggybank.config.ts src/tbh.config.ts
```

- [ ] **Step 3: Replace the contents of `src/tbh.config.ts`**

```ts
import type { ProjectConfig } from '@/types'

export const config: ProjectConfig = {
  name: 'TBH',
  tagline: 'Patron saint of genuine excitement.',
  description:
    'TBH is a Solana token themed around the TBH creature — the autism mascot and tiny chaos goblin famous for its viral YIPPEE! exclamation.',
  token: {
    symbol: 'TBH',
    address: '8A295DWFRHFBbMMmeTJQwXJSdnUe3wfh6QX6gK4Tpump',
    pumpFunUrl: 'https://pump.fun/coin/8A295DWFRHFBbMMmeTJQwXJSdnUe3wfh6QX6gK4Tpump',
    jupiterSwapUrl:
      'https://jup.ag/swap?sell=So11111111111111111111111111111111111111112&buy=8A295DWFRHFBbMMmeTJQwXJSdnUe3wfh6QX6gK4Tpump',
    dexScreenerUrl:
      'https://dexscreener.com/solana/8A295DWFRHFBbMMmeTJQwXJSdnUe3wfh6QX6gK4Tpump',
  },
  treasury: {
    wallet: 'REPLACE_ME_TBH_TREASURY_WALLET',
    solscanUrl: '',
  },
  theme: {
    accentColor: '#4ade80',
  },
  social: { twitter: '', telegram: '', tiktok: '' },
  appStoreUrl: '',
  mint: {
    priceUsd: 6.7,
    collectionName: 'TBH Honoraries',
    description:
      'An honorary PFP minted with $TBH — combining the TBH creature with your uploaded image.',
    creatorWallet: 'REPLACE_ME_TBH_CREATOR_WALLET',
    mintFeeSol: 0.02,
  },
}
```

- [ ] **Step 4: Update import paths in all 7 consumers**

For each of the following files, change `from '@/giggybank.config'` to `from '@/tbh.config'`:

- `src/app/layout.tsx`
- `src/app/page.tsx`
- `src/app/about/page.tsx`
- `src/app/mint/page.tsx`
- `src/components/layout/SiteHeader.tsx`
- `src/components/layout/SiteFooter.tsx`
- `src/lib/solana.ts`

(Tip: many of these files import the config near the top; in some files the import uses a semicolon, in others not — match the existing punctuation.)

- [ ] **Step 5: Verify no stale imports**

Run:
```bash
grep -rn "@/giggybank.config" src/ 2>/dev/null
```
Expected: No matches.

- [ ] **Step 6: Build**

Run: `npm run build`
Expected: PASS. The homepage now reads `TBH`/`Patron saint of genuine excitement.` from the new config. The Treasury CTA section hides because `treasury.wallet` starts with `REPLACE_ME`.

- [ ] **Step 7: Commit**

```bash
git add -A src/
git commit -m "$(cat <<'EOF'
refactor: rename config to tbh.config.ts and populate TBH values

Renames src/giggybank.config.ts to src/tbh.config.ts (history preserved
via git mv) and replaces contents with TBH values: name, tagline,
description, token address (8A29...pump on pump.fun), and placeholder
treasury + creator wallets. Updates the import path in all 7 consumers.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 10: Mint page copy sweep + delete framework promo block

**Goal:** Replace all `GiggyBank` references in `src/app/mint/page.tsx` with `TBH` equivalents, and delete the "ImpactTreasury Framework" promotional block at the bottom of the page.

**Files:**
- Modify: `src/app/mint/page.tsx`

- [ ] **Step 1: Verify current `GiggyBank` count in the file**

Run:
```bash
grep -cn "GiggyBank\|giggybank" src/app/mint/page.tsx
```
Note the count.

- [ ] **Step 2: Make the copy edits**

Apply these exact replacements throughout `src/app/mint/page.tsx`:

| Find | Replace |
|---|---|
| `'I confirm that I own the rights to the image I am uploading and agree to mint it as a GiggyBank Honorary PFP.'` | `'I confirm that I own the rights to the image I am uploading and agree to mint it as a TBH Honorary PFP.'` |
| `receive a unique GiggyBank honorary profile picture minted to your Solana wallet.` | `receive a unique TBH honorary profile picture minted to your Solana wallet.` |
| `alt="Your GiggyBank Honorary PFP preview"` | `alt="Your TBH Honorary PFP preview"` |
| `Sending {config.token.symbol} to the GiggyBank treasury...` | `Sending {config.token.symbol} to the {config.name} treasury...` |
| `Payment confirmed! AI is now styling your image with the GiggyBank mascot...` | `Payment confirmed! AI is now styling your image with the {config.name} creature...` |
| `'Your unique GiggyBank honorary NFT has been minted to your wallet.'` | `'Your unique TBH honorary NFT has been minted to your wallet.'` |
| `'Your unique GiggyBank honorary has been generated.'` | `'Your unique TBH honorary has been generated.'` |
| `alt="Your GiggyBank Honorary PFP"` | `alt="Your TBH Honorary PFP"` |
| `download="giggybank-honorary.png"` | `download="tbh-honorary.png"` |
| `Pay ${config.mint.priceUsd} worth of {config.token.symbol} tokens to the GiggyBank treasury.` | `Pay ${config.mint.priceUsd} worth of {config.token.symbol} tokens to the {config.name} treasury.` |
| `Your unique GiggyBank honorary PFP is minted directly to your Solana wallet.` | `Your unique {config.name} honorary PFP is minted directly to your Solana wallet.` |

- [ ] **Step 3: Delete the "ImpactTreasury Framework" block**

Delete the entire `{/* Framework & IP Details */}` block, which is the `<div className="mx-auto mt-12 max-w-2xl">` wrapper containing the `<h3>The ImpactTreasury Framework</h3>` heading and the GitHub link card. Roughly lines 685-725.

Also remove the now-unused imports — at the top of the file, the imports include `Layers` and `Github` from lucide-react. Remove them from the import statement if they're no longer referenced elsewhere in the file. (Verify by grepping the file for `Layers` and `Github` after the deletion.)

- [ ] **Step 4: Verify no `GiggyBank` references remain**

Run:
```bash
grep -n "GiggyBank\|giggybank" src/app/mint/page.tsx
```
Expected: No matches.

- [ ] **Step 5: Verify no broken imports**

Run:
```bash
grep -E "^import.*Layers|^import.*Github" src/app/mint/page.tsx
```
Expected: No matches (or matches only if those icons are still used somewhere in the file).

- [ ] **Step 6: Build**

Run: `npm run build`
Expected: PASS. (If TypeScript flags an unused import, remove it.)

- [ ] **Step 7: Commit**

```bash
git add src/app/mint/page.tsx
git commit -m "$(cat <<'EOF'
ui: rebrand mint page copy from GiggyBank to TBH

Replaces all user-facing GiggyBank references in the mint flow with TBH
equivalents (or config.name where the surrounding context allows). Also
deletes the "ImpactTreasury Framework" promo block at the bottom of the
page — that framework framing doesn't apply to a standalone TBH project.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 11: Fix `/api/generate` NFT name + description; config-drive `scripts/create-collection.ts`

**Goal:** Hardcoded NFT naming and description in the API route ignore config — fix that while rebranding. Make `scripts/create-collection.ts` config-driven for the collection name.

**Files:**
- Modify: `src/app/api/generate/route.ts` — lines 202 and 209
- Modify: `scripts/create-collection.ts` — line 23

- [ ] **Step 1: Update `src/app/api/generate/route.ts` line 202**

Find:
```ts
        const nftName = `GiggyBank Honorary #${mintNumber}`;
```

Replace with:
```ts
        const nftName = `TBH Honorary #${mintNumber}`;
```

- [ ] **Step 2: Update `src/app/api/generate/route.ts` line 209**

Find:
```ts
          description: "An honorary PFP minted with $GIGGYBANK",
```

Replace with:
```ts
          description: config.mint.description,
```

The file does not currently import `config`. Add this import to the import block at the top of the file (immediately after the existing `@/`-prefixed imports):

```ts
import { config } from "@/tbh.config";
```

- [ ] **Step 3: Update `scripts/create-collection.ts` line 23**

Find:
```ts
    name: "GiggyBank Honoraries",
```

Replace with:
```ts
    name: config.mint.collectionName,
```

The script lives in `scripts/` (outside `src/`), so the Next.js `@/` path alias may not resolve when running it via `ts-node`. Use a relative import instead — add this line to the existing import block at the top of the file:

```ts
import { config } from "../src/tbh.config";
```

- [ ] **Step 4: Verify**

Run:
```bash
grep -n "GiggyBank\|giggybank\|GIGGYBANK" src/app/api/generate/route.ts scripts/create-collection.ts
```
Expected: No matches.

- [ ] **Step 5: Build**

Run: `npm run build`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/app/api/generate/route.ts scripts/create-collection.ts
git commit -m "$(cat <<'EOF'
fix: drive NFT description and collection name from config

The /api/generate route hardcoded the NFT description as '$GIGGYBANK',
ignoring config.mint.description. The collection script hardcoded the
collection name, ignoring config.mint.collectionName. Both now read from
config. Also updates the hardcoded per-NFT name prefix to 'TBH Honorary'.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 12: Repo identity files — `package.json`, `.env.example`, README, CONTRIBUTING

**Goal:** Update the small identity files and rewrite the README so the repo presents itself as a TBH project.

**Files:**
- Modify: `package.json` — `name` field
- Modify: `.env.example` — header comment
- Modify (rewrite): `README.md`
- Modify: `CONTRIBUTING.md` — title + clone URL

- [ ] **Step 1: `package.json`**

Edit the `name` field:
```json
  "name": "giggybank",
```
becomes:
```json
  "name": "tbh-pfp",
```

- [ ] **Step 2: `.env.example` header**

Change the top comment block from:
```
# =============================================================================
# GiggyBank Environment Variables
# =============================================================================
```
to:
```
# =============================================================================
# TBH Environment Variables
# =============================================================================
```

- [ ] **Step 3: Rewrite `README.md`**

Replace the entire contents of `README.md` with:

```markdown
# TBH

TBH is a Solana token themed around the TBH creature — the autism mascot and tiny chaos goblin famous for its viral YIPPEE! exclamation. This repo is the community site: a Next.js app with on-chain Honorary PFP minting paid in $TBH.

**Token address:** `8A295DWFRHFBbMMmeTJQwXJSdnUe3wfh6QX6gK4Tpump` ([pump.fun](https://pump.fun/coin/8A295DWFRHFBbMMmeTJQwXJSdnUe3wfh6QX6gK4Tpump))

---

## What's in this repo

- A landing page describing TBH
- A `/mint` page where holders can mint Honorary PFPs — uploads composited with the TBH creature by Gemini, paid in $TBH, minted on Solana
- API routes that verify on-chain payment before triggering AI generation

All branding, token, treasury, social links, and mint config are driven from a single file: `src/tbh.config.ts`.

---

## Quick start

```bash
git clone https://github.com/jsigwart/impacttreasury-tbh.git
cd impacttreasury-tbh
npm install
cp .env.example .env.local
```

Fill in `.env.local`:

```env
# Gemini (AI image generation for PFP compositing)
GEMINI_API_KEY=

# AWS S3 (image hosting for generated PFPs)
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=us-east-1
AWS_S3_BUCKET=

# Database (any Postgres: Supabase, Neon, self-hosted, etc.)
DATABASE_URL=postgresql://user:password@host:5432/dbname

# Solana RPC (optional — defaults to public mainnet-beta)
SOLANA_RPC_URL=

# NFT Minting (Metaplex)
CREATOR_PRIVATE_KEY=          # Base58-encoded private key for the NFT creator/collection authority wallet
COLLECTION_MINT_ADDRESS=      # Output from: npx ts-node scripts/create-collection.ts
```

```bash
npm run dev
```

---

## Tech stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS
- Solana web3.js + wallet adapter + Metaplex (NFT minting)
- Postgres (replay-protection table for the payment-gated `/api/generate` endpoint)
- AWS S3 (generated image hosting)
- Google Gemini (AI compositing)

---

## Setup guides

- [`docs/GEMINI_SETUP.md`](docs/GEMINI_SETUP.md) — Gemini API key setup
- [`docs/AWS_SETUP.md`](docs/AWS_SETUP.md) — S3 bucket and IAM setup
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Full system architecture
- [`docs/SETUP.md`](docs/SETUP.md) — End-to-end setup walkthrough

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

---

## License

MIT.
```

- [ ] **Step 4: Update `CONTRIBUTING.md`**

Change the title:
```markdown
# Contributing to ImpactTreasury
```
becomes:
```markdown
# Contributing to TBH
```

And the clone URL example (around line 15):
```markdown
git clone https://github.com/YOUR_USERNAME/impacttreasury-giggybank.git
cd impacttreasury-giggybank
```
becomes:
```markdown
git clone https://github.com/YOUR_USERNAME/impacttreasury-tbh.git
cd impacttreasury-tbh
```

The "Thank you for your interest in contributing to ImpactTreasury!" line under the title — change `ImpactTreasury` to `TBH`.

- [ ] **Step 5: Verify**

Run:
```bash
grep -n "giggybank\|GiggyBank\|ImpactTreasury" README.md CONTRIBUTING.md .env.example package.json
```
Expected: No matches.

- [ ] **Step 6: Regenerate lockfile**

Run: `npm install`
Expected: Updates `package-lock.json` to reflect the new package name. No errors.

- [ ] **Step 7: Build**

Run: `npm run build`
Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json .env.example README.md CONTRIBUTING.md
git commit -m "$(cat <<'EOF'
chore: rebrand repo identity to TBH

- package.json name: giggybank -> tbh-pfp (and regenerate lockfile)
- .env.example header
- README: full rewrite, drops ImpactTreasury framework framing
- CONTRIBUTING: title + clone URL

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 13: Docs mechanical sweep

**Goal:** Replace `GiggyBank` / `giggybank` / `impacttreasury-giggybank` strings in `docs/*.md`. Flag remaining cause-specific copy with `<!-- TODO: rewrite for TBH context -->` markers — a proper docs rewrite is out of scope for this pass.

**Files:**
- Modify: `docs/ARCHITECTURE.md`
- Modify: `docs/AWS_SETUP.md`
- Modify: `docs/GEMINI_SETUP.md`
- Modify: `docs/SETUP.md`

- [ ] **Step 1: Mechanical string replacements across docs**

For each of the four files, apply these exact substitutions (case-sensitive):

| Find | Replace |
|---|---|
| `GiggyBank` | `TBH` |
| `giggybank` | `tbh` |
| `impacttreasury-giggybank` | `impacttreasury-tbh` |
| `ImpactTreasury` (only in these docs — keep the spec file's references) | `TBH` |

Use `sed -i '' 's/PATTERN/REPLACEMENT/g'` (macOS) per file, OR a series of edits — be careful with case-sensitivity.

Recommended commands:
```bash
for f in docs/ARCHITECTURE.md docs/AWS_SETUP.md docs/GEMINI_SETUP.md docs/SETUP.md; do
  sed -i '' \
    -e 's/impacttreasury-giggybank/impacttreasury-tbh/g' \
    -e 's/GiggyBank/TBH/g' \
    -e 's/giggybank/tbh/g' \
    -e 's/ImpactTreasury/TBH/g' \
    "$f"
done
```

- [ ] **Step 2: Verify replacement happened**

Run:
```bash
grep -n "GiggyBank\|giggybank\|ImpactTreasury\|impacttreasury-giggybank" docs/*.md
```
Expected: No matches.

- [ ] **Step 3: Add `<!-- TODO -->` markers for cause-specific phrasing**

Grep each file for cause-specific keywords:

```bash
grep -n -i -E "gig worker|high.tip drop|cause drop|real.world impact|impact campaign" docs/ARCHITECTURE.md docs/AWS_SETUP.md docs/GEMINI_SETUP.md docs/SETUP.md
```

For every line that matches, insert a TODO marker on the line immediately above it (manual edit per match, since `sed` insertion patterns vary):

```
<!-- TODO: rewrite for TBH context -->
The TBH treasury funds high-tip drops for gig workers.
```

This is a one-time sweep — don't try to rewrite the sentences. The markers flag them for a future pass. If a single section has multiple consecutive flagged lines, a single marker above the section header is sufficient.

- [ ] **Step 4: Build**

Run: `npm run build`
Expected: PASS. (Docs changes shouldn't affect the build, but verify nothing slipped.)

- [ ] **Step 5: Commit**

```bash
git add docs/ARCHITECTURE.md docs/AWS_SETUP.md docs/GEMINI_SETUP.md docs/SETUP.md
git commit -m "$(cat <<'EOF'
docs: mechanical rebrand sweep across docs/

Replaces GiggyBank/giggybank/ImpactTreasury references and updates the
repo URL. Flags cause-specific copy (gig workers, high-tip drops,
campaigns) with TODO markers for a future rewrite pass.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 14: Final verification

**Goal:** Confirm the rebrand is complete, the app builds cleanly, and pages render in the dev server.

**Files:** none (verification only)

- [ ] **Step 1: Final grep sweep**

Run:
```bash
grep -rn "giggybank\|GiggyBank\|ImpactTreasury\|bagsUrl\|impacttreasury-giggybank" src/ docs/ *.md package.json .env.example 2>/dev/null
```
Expected output: Only the `<!-- TODO: rewrite for TBH context -->` markers in `docs/*.md` (which are bare HTML comments, not the brand strings themselves). If the spec file at `docs/superpowers/specs/2026-05-19-tbh-rebrand-design.md` appears in results, that's fine — it documents the rebrand and naturally mentions both names.

- [ ] **Step 2: Build**

Run: `npm run build`
Expected: PASS, no warnings about unused imports or missing types.

- [ ] **Step 3: Lint**

Run: `npm run lint`
Expected: No new lint errors introduced by these changes.

- [ ] **Step 4: Dev server smoke test**

Run: `npm run dev`
Expected: Server starts. Open `http://localhost:3000` in a browser and confirm:
- `/` — Hero shows "TBH" and "Patron saint of genuine excitement.". No TikTok, no hackathon tweet, no "How High Tips are funded" section. Treasury CTA section is hidden (because `treasury.wallet` is `REPLACE_ME_*`).
- `/about` — Hero shows "TBH" and the description. Three sections: hero, "What is TBH?", "Honorary PFP Mint". No "Two types of drops", no "ImpactTreasury", no team lockup line.
- `/mint` — Mint page loads. No "ImpactTreasury Framework" block at the bottom. Mint flow copy says "TBH" / "TBH Honorary" / "TBH creature".
- `/framework` and `/whitepaper` — Should 404.

- [ ] **Step 5: Stop the dev server**

Ctrl-C the dev server process.

- [ ] **Step 6: Status check**

Run: `git status`
Expected: Clean working tree (or, if `package-lock.json` was modified by `npm install`, commit that separately).

- [ ] **Step 7: Push to origin**

Run: `git push origin main`
Expected: Push succeeds. The `impacttreasury-tbh` repo on GitHub now reflects the rebrand.

No commit — verification only.

---

## Post-rebrand follow-ups (out of scope)

These are documented in the spec under "Section 7" and are not part of this plan:

- Provide a TBH logo for `public/logo.png`
- Fill in real `treasury.wallet`, `treasury.solscanUrl`, `mint.creatorWallet` in `src/tbh.config.ts`
- Fill in social handles in `config.social`
- Refine tagline, description, mint pricing
- Doc rewrite to remove gig-worker / high-tip-drop residue (resolve the `<!-- TODO -->` markers)
- Optional theme color overhaul (currently `green-*` classes are hardcoded throughout the UI; `config.theme.accentColor` is decorative until that plumbing exists)
