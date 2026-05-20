const { Keypair } = require("@solana/web3.js")
const { writeFileSync } = require("fs")

const outPath = process.argv[2]
if (!outPath) {
  console.error("Usage: node scripts/generate-creator-keypair.js <output-path>")
  process.exit(1)
}

const kp = Keypair.generate()
writeFileSync(outPath, JSON.stringify(Array.from(kp.secretKey)))
console.log("Public address:", kp.publicKey.toBase58())
console.log("Keypair saved to:", outPath)
