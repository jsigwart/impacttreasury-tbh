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
