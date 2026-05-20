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
