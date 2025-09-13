"use client"

import { useState, useEffect, useCallback } from "react"
import { LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js"
import { useWallet, useConnection } from "@solana/wallet-adapter-react"
import { AnchorProvider, Program } from "@project-serum/anchor"
import type { SolanaContextType, WalletBalance, TenderDisplay } from "@/lib/solana/types"
import { PROGRAM_ID, IDL } from "@/lib/solana/tender-program"
import { toast } from "@/hooks/use-toast"

export function useSolana(): SolanaContextType {
  const { connection } = useConnection()
  const wallet = useWallet()
  const [balance, setBalance] = useState<WalletBalance>({ sol: 0, tokens: {} })
  const [program, setProgram] = useState<any>(null)
  const [tenders, setTenders] = useState<TenderDisplay[]>([])
  const [loading, setLoading] = useState(false)

  const getProgram = useCallback(() => {
    if (!wallet.publicKey || !wallet.signTransaction) return null
    const provider = new AnchorProvider(connection, wallet as any, {})
    return new Program(IDL as any, PROGRAM_ID, provider)
  }, [connection, wallet])

  const getTenderAddress = useCallback(
    (tenderId: string) => {
      if (!wallet.publicKey) return null
      const [tenderAddress] = PublicKey.findProgramAddressSync(
        [Buffer.from("tender"), Buffer.from(tenderId)],
        PROGRAM_ID,
      )
      return tenderAddress
    },
    [wallet.publicKey],
  )

  useEffect(() => {
    if (wallet.connected && wallet.publicKey) {
      console.log("[v0] Wallet connected, initializing Anchor program")
      const anchorProgram = getProgram()
      setProgram(anchorProgram)
      updateBalance()
      if (anchorProgram) {
        refreshTenders()
      }
    } else {
      setProgram(null)
      setBalance({ sol: 0, tokens: {} })
      setTenders([])
    }
  }, [wallet.connected, wallet.publicKey, connection, getProgram])

  const loadTenders = useCallback(async () => {
    if (!wallet.publicKey || !program) return []

    setLoading(true)
    try {
      console.log("[v0] Loading tenders from blockchain...")

      // Fetch all TenderVault accounts
      const tenderAccounts = await program.account.tenderVault.all()
      console.log("[v0] Found", tenderAccounts.length, "tender accounts")

      const tendersData = tenderAccounts.map((account, index): TenderDisplay => {
        const tenderVault = account.account as any

        console.log(`[v0] Tender ${index + 1} data:`, {
          tenderId: tenderVault.tenderId,
          admin: tenderVault.admin?.toString(),
          contractor: tenderVault.contractor?.toString(),
          totalBudget: tenderVault.totalBudget?.toNumber(),
          status: tenderVault.status,
          milestones: tenderVault.milestones?.length || 0,
          bids: tenderVault.bids?.length || 0,
        })

        const budgetValue = tenderVault.totalBudget?.toNumber() || 0
        const statusKey = Object.keys(tenderVault.status)[0]
        const statusMap = {
          active: "Активный",
          inProgress: "В процессе",
          closed: "Закрыт",
          cancelled: "Отменен",
        }

        const title = `Тендер ${tenderVault.tenderId}`
        const description = `Государственный тендер на сумму ${budgetValue} единиц`
        const category = budgetValue > 500 ? "Крупные закупки" : "Стандартные закупки"

        return {
          publicKey: account.publicKey,
          tenderId: tenderVault.tenderId,
          admin: tenderVault.admin,
          contractor: tenderVault.contractor,
          totalBudget: tenderVault.totalBudget,
          totalDeposited: tenderVault.totalDeposited,
          totalPaid: tenderVault.totalPaid,
          milestones: tenderVault.milestones || [],
          bids: tenderVault.bids || [],
          status: statusMap[statusKey] || statusKey || "Активный",
          // Add display fields using real blockchain data
          organizer: tenderVault.admin,
          selectedContractor: tenderVault.contractor,
          createdAt: new Date(),
          deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          title,
          description,
          category,
        }
      })

      console.log(
        "[v0] Processed tenders for display:",
        tendersData.map((t) => ({
          title: t.title,
          status: t.status,
          budget: `${t.totalBudget?.toNumber() || 0} единиц`,
          bids: t.bids?.length || 0,
        })),
      )

      setTenders(tendersData)
      return tendersData
    } catch (error) {
      console.error("[v0] Error loading tenders:", error)
      setTenders([])
      return []
    } finally {
      setLoading(false)
    }
  }, [wallet.publicKey, program])

  const updateBalance = useCallback(async () => {
    if (wallet.publicKey) {
      try {
        setLoading(true)
        console.log("[v0] Fetching wallet balance...")

        // Get SOL balance
        const solBalance = await connection.getBalance(wallet.publicKey)
        console.log("[v0] SOL balance:", solBalance / LAMPORTS_PER_SOL)

        const tokens: { [mint: string]: number } = {}

        setBalance({
          sol: solBalance / LAMPORTS_PER_SOL,
          tokens,
        })
      } catch (error) {
        console.error("Failed to get balance:", error)
        setBalance({ sol: 0, tokens: {} })
      } finally {
        setLoading(false)
      }
    }
  }, [wallet.publicKey, connection])

  const refreshTenders = useCallback(async () => {
    console.log("[v0] Refreshing tenders from blockchain...")
    await loadTenders()
  }, [loadTenders])

  const createTender = useCallback(async (params: any): Promise<string> => {
    throw new Error("Use useSolanaTenders hook for tender operations")
  }, [])

  const submitBid = useCallback(async (tenderKey: PublicKey, params: any): Promise<void> => {
    throw new Error("Use useSolanaTenders hook for tender operations")
  }, [])

  const connectWallet = async () => {
    try {
      if (!wallet.connected) {
        await wallet.connect()
        toast({
          title: "Кошелек подключен",
          description: "Успешное подключение к Solana кошельку",
        })
      }
    } catch (error) {
      console.error("Failed to connect wallet:", error)
      toast({
        title: "Ошибка подключения",
        description: "Не удалось подключить кошелек",
        variant: "destructive",
      })
    }
  }

  const disconnectWallet = () => {
    try {
      wallet.disconnect()
      toast({
        title: "Кошелек отключен",
        description: "Кошелек успешно отключен",
      })
    } catch (error) {
      console.error("Failed to disconnect wallet:", error)
    }
  }

  return {
    connection,
    wallet,
    program,
    isConnected: wallet.connected && !!wallet.publicKey,
    balance,
    tenders,
    loading,
    connectWallet,
    disconnectWallet,
    refreshTenders,
    createTender,
    submitBid,
  }
}
