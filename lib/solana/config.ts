import { Connection, clusterApiUrl, PublicKey } from "@solana/web3.js"

// Program ID from the requirements
export const PROGRAM_ID = new PublicKey("CYb1N2xNaaMWtaEqfAxdqWLMsy4Abj6WzPgMwCYX1reS")

// Network configuration - using Devnet for development
export const NETWORK = clusterApiUrl("devnet")
export const connection = new Connection(NETWORK, "confirmed")

// USDC mint address on Devnet (for payments)
export const USDC_MINT = new PublicKey("4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU")

export function getProgram(provider: any): null {
  console.log("[v0] Skipping Anchor program initialization to avoid BN errors")
  console.log("[v0] Using direct Solana web3.js for blockchain interactions")
  return null
}
