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
