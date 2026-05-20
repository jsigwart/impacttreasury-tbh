# TBH Rebrand Design

**Date:** 2026-05-19
**Repo:** `jsigwart/impacttreasury-tbh` (forked codebase from `jsigwart/impacttreasury-giggybank`)
**Scope:** Approach B — mechanical rebrand + strip impact-themed pages. Treats the codebase as a standalone TBH project; drops the "ImpactTreasury framework" framing entirely.

---

## Context

The codebase originated as `ImpactTreasury` — a reusable framework with `GiggyBank` as its first deployment. Branding, token, treasury, and copy are driven from `src/giggybank.config.ts`. This rebrand repositions the codebase as a single-purpose TBH project: a PFP generator and treasury site for the TBH coin (Solana, pump.fun, token address `8A295DWFRHFBbMMmeTJQwXJSdnUe3wfh6QX6gK4Tpump`).

TBH is **not** a cause/impact coin. Pages that exist to explain the impact framework (`/framework`, `/whitepaper`) are deleted; pages that mix product and impact framing (`/`, `/about`) are simplified.

Theme color (`#4ade80` green) stays in this pass. The hardcoded `green-*` Tailwind classes throughout the UI mean the config color isn't actually plumbed through — a real theme swap is a separate effort.

---

## 1. Config rename & type changes

**Rename file:** `src/giggybank.config.ts` → `src/tbh.config.ts`.

**New config contents:**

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

**Type changes — `src/types/index.ts`:**

- Rename `token.bagsUrl: string` → `token.pumpFunUrl: string`
- Remove `cause: string`
- Remove `team: { lockupMonths: number }`

**Import path updates:** every `from '@/giggybank.config'` becomes `from '@/tbh.config'`. Affected files:

- `src/app/layout.tsx`
- `src/app/page.tsx`
- `src/app/about/page.tsx`
- `src/app/mint/page.tsx`
- `src/components/layout/SiteHeader.tsx`
- `src/components/layout/SiteFooter.tsx`
- `src/lib/solana.ts`
- (And any others surfaced by `grep -rln "@/giggybank.config"`)

**Placeholders flagged for user follow-up (do not block this pass):**

- `treasury.wallet`, `treasury.solscanUrl`
- `mint.creatorWallet`
- `social.twitter`, `social.telegram`, `social.tiktok`
- `appStoreUrl`
- `tagline`, `description`, `mint.description` — drafts pulled from user-supplied summary; user expected to refine
- `mint.priceUsd`, `mint.mintFeeSol` — inherited from giggybank's economics

---

## 2. Pages

### Delete entirely

- `src/app/framework/` — 217 lines, all about the ImpactTreasury framework concept
- `src/app/whitepaper/` — 400 lines, treasury mechanics + team lockup + impact campaigns
- `src/components/TikTokEmbed.tsx` — becomes dead code after homepage rewrite

### Homepage — `src/app/page.tsx`

**Remove:**

- "Bags App Genesis Cohort" pill + "Vote For Us" button (hackathon-specific)
- "Powered by Bags.fm fee-sharing" pill
- "High-Tip Drops for gig workers" hero headline (replace below)
- TikTok embed section (giggybank's video)
- Hackathon tweet embed section
- "How High Tips are funded" 3-step pipeline (entirely cause-coin framing)
- "The loop" flywheel that ends in Tip/Prove steps — replace with a shorter Trade → Fees → Treasury → Mint → Grow loop, dropping cause-specific steps
- "Read the full whitepaper" link

**Keep + rewrite:**

- Hero: replace the static headline with config-driven content — `<h1>{config.name}</h1>` with `<p>{config.tagline}</p>` as the subhead. Keep Trade button + token address link.
- "Honorary PFP" section: drop the line `"Every mint fee goes directly to the treasury, funding more tips for gig workers"` and the bullet `"Mint fees fund the High-Tip Drop treasury"`. Replace `"GiggyBank mascot"` → `"TBH creature"`.
- "Treasury CTA": keep structurally (wallet + Solscan), but conditionally render — hide the section when `config.treasury.wallet.startsWith('REPLACE_ME')` is true, so it doesn't render a broken section pre-launch.

### `/about` — `src/app/about/page.tsx`

Target ~80 lines (down from 261).

**Keep:**

- Hero: replace static headline with config-driven content (same approach as homepage: `{config.name}` as headline, `{config.description}` as body)
- "What is TBH?" — rewritten from "What is GiggyBank?": describe TBH the coin and the TBH creature, drop gig-worker tipping content, drop the `team.lockupMonths` paragraph entirely
- "Honorary PFP Mint" section — lightly rewritten: drop "funding more tips for gig workers" line; "GiggyBank mascot" → "TBH creature"

**Delete:**

- "Two types of drops" section (High-Tip Drops + Cause Drops)
- "The loop" section (impact flywheel)
- "Transparency commitment" section (lottery/community-fund disclaimer)
- "Built on ImpactTreasury" section (framework framing)
- "Join the movement" CTA (impact framing)

### Header — `src/components/layout/SiteHeader.tsx`

- Remove Whitepaper link from desktop nav and mobile nav (both copies)
- Nav becomes: Mint + Get TBH button
- /about reachable only via the footer

### Footer — `src/components/layout/SiteFooter.tsx`

- Explore section: remove Whitepaper + Framework links. Becomes: Mint, About.
- Resources section: rename "Bags.fm" link → "pump.fun", using new `pumpFunUrl` config field
- Bottom bar: replace `"The first live deployment of ImpactTreasury — turning token fees into real-world impact."` with a short tagline-driven line; replace `"Powered by Bags.fm"` with `"Powered by pump.fun"`
- Update hardcoded GitHub URL: `impacttreasury-giggybank` → `impacttreasury-tbh`
- Remove hardcoded Discord link (`https://discord.gg/mqDHNccZxr` — giggybank's invite); keep the JSX structure so a future TBH Discord URL via config is a one-line add

---

## 3. Identity & file-level changes

- **`package.json`:** `"name": "giggybank"` → `"tbh-pfp"`
- **`.env.example`:** header `"GiggyBank Environment Variables"` → `"TBH Environment Variables"`
- **`README.md`:** full rewrite, ~50 lines. New content: what TBH is (one paragraph), local dev setup (`git clone`, `npm install`, `cp .env.example .env.local`, `npm run dev`), tech stack, pointers to `docs/`. Drop: Bags hackathon badges, "What You Get" framework copy, "How It Works" diagram, "Reference Deployment: GiggyBank" section. Clone URL → `impacttreasury-tbh`.
- **`CONTRIBUTING.md`:** title `"Contributing to ImpactTreasury"` → `"Contributing to TBH"`; clone URL → `impacttreasury-tbh`. Rest stays.
- **`package-lock.json`:** regenerated by `npm install` after the name change.

---

## 4. Remaining code copy & latent bug fixes

### `src/app/mint/page.tsx` (~12 user-facing strings)

- All "GiggyBank Honorary" / "GiggyBank treasury" / "GiggyBank mascot" → "TBH Honorary" / "TBH treasury" / "TBH creature"
- Download filename `giggybank-honorary.png` → `tbh-honorary.png`
- Delete the "GiggyBank is built on ImpactTreasury" block + the GitHub link card at the bottom of the page (~lines 690–720)

### `src/app/api/generate/route.ts`

- Line 202: `\`GiggyBank Honorary #${mintNumber}\`` → `\`TBH Honorary #${mintNumber}\`` (hardcoded, matches existing pattern)
- Line 209: hardcoded `description: "An honorary PFP minted with $GIGGYBANK"` → use `config.mint.description` (config field already exists, was being ignored — latent bug)

### `scripts/create-collection.ts`

- Line 23: hardcoded `name: "GiggyBank Honoraries"` → `config.mint.collectionName`

### `docs/` — mechanical sweep across 4 files (888 lines)

- `GiggyBank` → `TBH`, `giggybank` → `tbh`, `impacttreasury-giggybank` → `impacttreasury-tbh`
- **Known caveat:** docs reference cause-specific concepts (gig workers, high-tip drops, campaigns). A find/replace leaves some sentences reading awkwardly. Flag each such occurrence inline with `<!-- TODO: rewrite for TBH context -->`. Proper doc rewrite is a separate effort, intentionally out of scope.

---

## 5. Explicitly out of scope (deferred)

- Theme color change. Hardcoded `green-*` Tailwind classes stay; plumbing `config.theme.accentColor` through the UI is a separate effort.
- New mascot/logo. `public/logo.png` stays unchanged until user provides a TBH asset.
- New Yippee/chaos-goblin homepage aesthetic.
- Pet Sim / "tbh souls" game integrations or links.
- Full rewrite of `docs/` cause-specific copy.
- Real treasury and creator wallet values.
- Real social handles, Discord URL, App Store URL.
- Git history rewrite. Commits stay as-is. The `upstream` remote pointing at giggybank stays in place.

---

## 6. Verification

After implementation:

1. `npm install` — regenerates lockfile, confirms no broken deps from the package rename
2. `npm run build` — must pass; catches type breakage from removing `cause` / `team` and renaming `bagsUrl`
3. `npm run dev` — manually browse `/`, `/about`, `/mint`. Each renders without error. Treasury CTA on homepage stays hidden because `treasury.wallet` is still the placeholder.
4. Final sweep: `grep -rn "giggybank\|GiggyBank" src/ docs/ *.md package.json .env.example` — only acceptable matches are the `<!-- TODO -->` markers added in `docs/`.

---

## 7. Follow-up items (post-merge)

Items deliberately deferred from this pass that the user should know about:

- Provide TBH logo for `public/logo.png`
- Fill in real `treasury.wallet`, `treasury.solscanUrl`, `mint.creatorWallet`
- Fill in social handles or remove unused footer links
- Rewrite tagline / description with final voice
- Decide on mint pricing (`priceUsd`, `mintFeeSol`)
- Doc rewrite pass to remove gig-worker / high-tip-drop residue from `docs/`
- Optional theme color overhaul (config → Tailwind plumbing)
