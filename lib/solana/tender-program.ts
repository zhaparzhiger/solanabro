import { PublicKey } from "@solana/web3.js"

export const PROGRAM_ID = new PublicKey("CYb1N2xNaaMWtaEqfAxdqWLMsy4Abj6WzPgMwCYX1reS")

export const IDL = {
  version: "0.1.0",
  name: "tender_token",
  instructions: [
    {
      name: "initializeTender",
      accounts: [
        { name: "tenderVault", isMut: true, isSigner: true },
        { name: "admin", isMut: true, isSigner: true },
        { name: "systemProgram", isMut: false, isSigner: false },
      ],
      args: [
        { name: "tenderId", type: "string" },
        { name: "totalBudget", type: "u64" },
        { name: "milestones", type: { vec: { defined: "Milestone" } } },
      ],
    },
    {
      name: "submitBid",
      accounts: [
        { name: "tenderVault", isMut: true, isSigner: false },
        { name: "bidder", isMut: true, isSigner: true },
      ],
      args: [
        { name: "bidAmount", type: "u64" },
        { name: "bidDuration", type: "u64" },
        { name: "bidDocs", type: "string" },
      ],
    },
    {
      name: "assignContractor",
      accounts: [
        { name: "tenderVault", isMut: true, isSigner: false },
        { name: "admin", isMut: true, isSigner: true },
      ],
      args: [{ name: "contractor", type: "publicKey" }],
    },
    {
      name: "depositBudget",
      accounts: [
        { name: "tenderVault", isMut: true, isSigner: false },
        { name: "admin", isMut: true, isSigner: true },
        { name: "adminTokenAccount", isMut: true, isSigner: false },
        { name: "vaultTokenAccount", isMut: true, isSigner: false },
        { name: "tokenProgram", isMut: false, isSigner: false },
      ],
      args: [{ name: "amount", type: "u64" }],
    },
    {
      name: "releaseMilestone",
      accounts: [
        { name: "tenderVault", isMut: true, isSigner: false },
        { name: "admin", isMut: true, isSigner: true },
        { name: "vaultTokenAccount", isMut: true, isSigner: false },
        { name: "contractorTokenAccount", isMut: true, isSigner: false },
        { name: "tokenProgram", isMut: false, isSigner: false },
      ],
      args: [{ name: "milestoneIndex", type: "u64" }],
    },
    {
      name: "closeTender",
      accounts: [
        { name: "tenderVault", isMut: true, isSigner: false },
        { name: "admin", isMut: true, isSigner: true },
      ],
      args: [],
    },
  ],
  accounts: [
    {
      name: "TenderVault",
      type: {
        kind: "struct",
        fields: [
          { name: "admin", type: "publicKey" },
          { name: "contractor", type: "publicKey" },
          { name: "tenderId", type: "string" },
          { name: "totalBudget", type: "u64" },
          { name: "totalDeposited", type: "u64" },
          { name: "totalPaid", type: "u64" },
          { name: "milestones", type: { vec: { defined: "Milestone" } } },
          { name: "bids", type: { vec: { defined: "Bidder" } } },
          { name: "status", type: { defined: "TenderStatus" } },
        ],
      },
    },
  ],
  types: [
    {
      name: "Milestone",
      type: {
        kind: "struct",
        fields: [
          { name: "description", type: "string" },
          { name: "amount", type: "u64" },
          { name: "status", type: { defined: "MilestoneStatus" } },
        ],
      },
    },
    {
      name: "Bidder",
      type: {
        kind: "struct",
        fields: [
          { name: "bidder", type: "publicKey" },
          { name: "amount", type: "u64" },
          { name: "duration", type: "u64" },
          { name: "docs", type: "string" },
        ],
      },
    },
    {
      name: "TenderStatus",
      type: {
        kind: "enum",
        variants: [{ name: "Active" }, { name: "InProgress" }, { name: "Closed" }],
      },
    },
    {
      name: "MilestoneStatus",
      type: {
        kind: "enum",
        variants: [{ name: "Pending" }, { name: "Completed" }],
      },
    },
  ],
  errors: [
    { code: 6000, name: "Unauthorized", msg: "Unauthorized access" },
    { code: 6001, name: "TenderClosed", msg: "Tender is closed" },
    { code: 6002, name: "InvalidMilestone", msg: "Invalid milestone index" },
    { code: 6003, name: "MilestoneCompleted", msg: "Milestone already completed" },
    { code: 6004, name: "IncompleteMilestones", msg: "Incomplete milestones" },
  ],
}
