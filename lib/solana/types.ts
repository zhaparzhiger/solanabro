import type { PublicKey } from "@solana/web3.js"
import type { BN } from "@coral-xyz/anchor"

export interface TenderVault {
  admin: PublicKey
  contractor: PublicKey
  tenderId: string
  totalBudget: BN
  totalDeposited: BN
  totalPaid: BN
  milestones: Milestone[]
  bids: Bidder[]
  status: TenderStatus
}

export interface Milestone {
  description: string
  amount: BN
  status: MilestoneStatus
}

export interface Bidder {
  bidder: PublicKey
  amount: BN
  duration: BN
  docs: string // JSON for off-chain Gemini AI analysis
}

export enum TenderStatus {
  Active = "Active",
  InProgress = "InProgress",
  Closed = "Closed",
}

export enum MilestoneStatus {
  Pending = "Pending",
  Completed = "Completed",
}

export interface TenderDisplay extends TenderVault {
  publicKey: PublicKey
  title: string
  description: string
  category: string
  deadline: Date
  createdAt: Date
  aiReview?: string
}

export interface WalletBalance {
  sol: number
  tokens: { [mint: string]: number }
}

export interface SolanaContextType {
  connection: any
  wallet: any
  program: any
  isConnected: boolean
  balance: WalletBalance
  tenders: TenderDisplay[]
  loading: boolean
  connectWallet: () => Promise<void>
  disconnectWallet: () => void
  refreshTenders: () => Promise<void>
  createTender: (params: CreateTenderParams) => Promise<string>
  submitBid: (tenderKey: PublicKey, params: SubmitBidParams) => Promise<void>
}

export interface CreateTenderParams {
  tenderId: string
  totalBudget: number
  milestones: {
    description: string
    amount: number
  }[]
  title: string
  description: string
  category: string
  deadline: Date
}

export interface SubmitBidParams {
  bidAmount: number
  bidDuration: number
  bidDocs: string
}
