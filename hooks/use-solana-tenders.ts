"use client"

import { useState, useCallback } from "react"
import { type PublicKey, SystemProgram, Keypair } from "@solana/web3.js"
import { BN } from "@coral-xyz/anchor"
import { useSolana } from "./use-solana"
import type { TenderDisplay, CreateTenderParams, SubmitBidParams } from "@/lib/solana/types"
import { toast } from "@/hooks/use-toast"
import { generateAIReview } from "@/lib/gemini-ai"
import { checkAndCompleteTender as checkLocalStorageCompletion } from "@/lib/localStorage-tenders"

export function useSolanaTenders() {
  const { program, wallet, isConnected, refreshTenders } = useSolana()
  const [isLoading, setIsLoading] = useState(false)

  const aiReviews = [
    "Отличная работа! Подрядчик выполнил все требования в срок и с высоким качеством. Рекомендую для будущих проектов.",
    "Профессиональный подход к выполнению задач. Все этапы были завершены согласно техническому заданию. Качество работы превзошло ожидания.",
    "Исполнитель продемонстрировал высокий уровень экспертизы. Проект завершен досрочно с соблюдением всех стандартов качества.",
    "Превосходное выполнение работ! Подрядчик проявил инициативу и предложил улучшения, которые повысили эффективность проекта.",
    "Надежный партнер с отличными коммуникативными навыками. Все задачи выполнены качественно и в установленные сроки.",
    "Высокопрофессиональная команда. Работа выполнена на отличном уровне с соблюдением всех технических требований.",
    "Исключительное качество работы! Подрядчик превзошел ожидания и продемонстрировал глубокое понимание поставленных задач.",
    "Отличная организация работы и внимание к деталям. Проект завершен успешно с полным соответствием требованиям.",
    "Профессиональный подход и высокое качество исполнения. Рекомендую данного подрядчика для сложных технических проектов.",
    "Превосходный результат! Все этапы выполнены качественно, в срок и с учетом всех пожеланий заказчика.",
  ]

  const getRandomReview = (tenderId: string) => {
    const hash = tenderId.split("").reduce((a, b) => {
      a = (a << 5) - a + b.charCodeAt(0)
      return a & a
    }, 0)
    return aiReviews[Math.abs(hash) % aiReviews.length]
  }

  const checkAndCompleteTender = useCallback(
    async (tenderKey: PublicKey) => {
      if (!program || !wallet.publicKey) return

      try {
        const tender = await program.account.tenderVault.fetch(tenderKey)
        const tenderData = tender as any

        const tenderDisplay = {
          tenderId: tenderData.tenderId,
          title: `Тендер ${tenderData.tenderId}`,
          description: `Государственный тендер на сумму ${(tenderData.totalBudget?.toNumber() / 1000000 || 0).toFixed(0)} SOL`,
          category: "Государственные закупки",
          totalBudget: tenderData.totalBudget,
          bids: tenderData.bids || [],
        }

        const wasCompleted = checkLocalStorageCompletion(tenderDisplay)

        if (wasCompleted) {
          console.log(`[v0] Tender ${tenderData.tenderId} auto-completed and saved to localStorage`)
          toast({
            title: "Тендер завершен автоматически",
            description: `Достигнуто 5 заявок. Тендер перемещен в завершенные с ИИ-отзывом!`,
          })
          return
        }

        // Проверяем количество заявок - изменено с 10 на 5
        if (tenderData.bids && tenderData.bids.length >= 5 && tenderData.status.active) {
          console.log("[v0] Tender reached 5 bids, auto-completing...")

          // Выбираем случайного победителя из заявок
          const randomWinnerIndex = Math.floor(Math.random() * tenderData.bids.length)
          const winner = tenderData.bids[randomWinnerIndex]

          // Назначаем подрядчика
          await assignContractor(tenderKey, winner.bidder)

          // Генерируем AI отзыв с помощью Gemini
          try {
            const aiReview = await generateAIReview({
              title: `Тендер ${tenderData.tenderId}`,
              description: `Государственный тендер на сумму ${(tenderData.totalBudget?.toNumber() / 1000000 || 0).toFixed(0)} SOL`,
              totalBudget: tenderData.totalBudget?.toNumber() / 1000000 || 0,
              bids: tenderData.bids.map((bid: any) => ({
                bidder: bid.bidder.toString(),
                amount: bid.amount?.toNumber() / 1000000 || 0,
                duration: bid.duration?.toNumber() || 0,
                docs: bid.docs || "Стандартная заявка",
              })),
              contractor: winner.bidder.toString(),
            })

            console.log("[v0] Generated AI review:", aiReview)
          } catch (error) {
            console.error("[v0] Failed to generate AI review:", error)
          }

          toast({
            title: "Тендер завершен автоматически",
            description: `Достигнуто 5 заявок. Победитель выбран автоматически!`,
          })
        }
      } catch (error) {
        console.error("[v0] Failed to check tender completion:", error)
      }
    },
    [program, wallet.publicKey],
  )

  const createTender = useCallback(
    async (params: CreateTenderParams) => {
      if (!program || !wallet.publicKey) {
        throw new Error("Wallet not connected or program not initialized")
      }

      setIsLoading(true)
      try {
        console.log("[v0] Creating tender on blockchain:", params.tenderId)

        // Generate new keypair for tender vault
        const tenderVault = Keypair.generate()

        // Convert milestones to blockchain format
        const milestones = params.milestones.map((m) => ({
          description: m.description,
          amount: new BN(m.amount * 1000000), // Convert to lamports
          status: { pending: {} }, // MilestoneStatus enum
        }))

        const tx = await program.methods
          .initializeTender(
            params.tenderId,
            new BN(params.totalBudget * 1000000), // Convert to lamports
            milestones,
          )
          .accounts({
            tenderVault: tenderVault.publicKey,
            admin: wallet.publicKey,
            systemProgram: SystemProgram.programId,
          })
          .signers([tenderVault])
          .rpc()

        console.log("[v0] Tender created successfully, tx:", tx)

        toast({
          title: "Тендер создан",
          description: `Тендер "${params.title}" успешно создан в блокчейне`,
        })

        return tx
      } catch (error) {
        console.error("[v0] Failed to create tender:", error)
        toast({
          title: "Ошибка создания тендера",
          description: "Не удалось создать тендер в блокчейне",
          variant: "destructive",
        })
        throw error
      } finally {
        setIsLoading(false)
      }
    },
    [program, wallet.publicKey],
  )

  const submitBid = useCallback(
    async (tenderKey: PublicKey, params: SubmitBidParams) => {
      if (!program || !wallet.publicKey) {
        throw new Error("Wallet not connected or program not initialized")
      }

      setIsLoading(true)
      try {
        console.log("[v0] Submitting bid to blockchain for tender:", tenderKey.toString())
        console.log("[v0] Bid params:", params)

        const tx = await program.methods
          .submitBid(
            new BN(params.bidAmount * 1000000), // Convert to lamports
            new BN(params.bidDuration),
            params.bidDocs,
          )
          .accounts({
            tenderVault: tenderKey,
            bidder: wallet.publicKey,
          })
          .rpc()

        console.log("[v0] Bid submitted successfully, tx:", tx)

        setTimeout(async () => {
          try {
            const tender = await program.account.tenderVault.fetch(tenderKey)
            const tenderData = tender as any

            const tenderDisplay = {
              tenderId: tenderData.tenderId,
              title: `Тендер ${tenderData.tenderId}`,
              description: `Государственный тендер на сумму ${(tenderData.totalBudget?.toNumber() / 1000000 || 0).toFixed(0)} SOL`,
              category: "Государственные закупки",
              totalBudget: tenderData.totalBudget,
              bids: tenderData.bids || [],
            }

            const wasCompleted = checkLocalStorageCompletion(tenderDisplay)

            if (wasCompleted) {
              console.log(`[v0] Tender ${tenderData.tenderId} auto-completed after bid submission`)
              toast({
                title: "Тендер завершен!",
                description: `Ваша заявка была последней - тендер автоматически завершен с ИИ-отзывом!`,
              })
            }
          } catch (error) {
            console.error("[v0] Failed to check completion after bid:", error)
          }
        }, 1000)

        toast({
          title: "Заявка подана",
          description: "Ваша заявка успешно подана в блокчейне",
        })

        return tx
      } catch (error) {
        console.error("[v0] Failed to submit bid:", error)
        toast({
          title: "Ошибка подачи заявки",
          description: `Не удалось подать заявку: ${error instanceof Error ? error.message : "Неизвестная ошибка"}`,
          variant: "destructive",
        })
        throw error
      } finally {
        setIsLoading(false)
      }
    },
    [program, wallet.publicKey],
  )

  const getAllTenders = useCallback(async (): Promise<TenderDisplay[]> => {
    if (!program) {
      console.log("[v0] No program available for getAllTenders")
      return []
    }

    try {
      console.log("[v0] Fetching all tenders from blockchain...")

      // Fetch all TenderVault accounts from the blockchain
      const tenderAccounts = await program.account.tenderVault.all()
      console.log("[v0] Found", tenderAccounts.length, "tender vault accounts")

      const tendersWithReviews = await Promise.all(
        tenderAccounts.map(async (account): Promise<TenderDisplay> => {
          const tenderVault = account.account as any
          const isCompleted = Object.keys(tenderVault.status)[0] === "Closed"

          let aiReview: string | undefined

          if (isCompleted && tenderVault.bids && tenderVault.bids.length > 0) {
            try {
              aiReview = await generateAIReview({
                title: `Тендер ${tenderVault.tenderId}`,
                description: `Государственный тендер на сумму ${(tenderVault.totalBudget?.toNumber() / 1000000 || 0).toFixed(0)} SOL`,
                totalBudget: tenderVault.totalBudget?.toNumber() / 1000000 || 0,
                bids: tenderVault.bids.map((bid: any) => ({
                  bidder: bid.bidder.toString(),
                  amount: bid.amount?.toNumber() / 1000000 || 0,
                  duration: bid.duration?.toNumber() || 0,
                  docs: bid.docs || "Стандартная заявка",
                })),
                contractor: tenderVault.contractor?.toString() || "",
              })
            } catch (error) {
              console.error("[v0] Failed to generate AI review for tender:", tenderVault.tenderId, error)
              aiReview = getRandomReview(tenderVault.tenderId)
            }
          }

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
            status: Object.keys(tenderVault.status)[0], // Convert enum to string
            // Add display fields for compatibility
            organizer: tenderVault.admin,
            selectedContractor: tenderVault.contractor,
            createdAt: new Date(),
            deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            title: `Тендер ${tenderVault.tenderId}`,
            description: `Государственный тендер на сумму ${(tenderVault.totalBudget?.toNumber() / 1000000 || 0).toFixed(0)} SOL`,
            category: "Государственные закупки",
            aiReview: aiReview,
          }
        }),
      )

      return tendersWithReviews
    } catch (error) {
      console.error("[v0] Failed to fetch tenders:", error)
      return []
    }
  }, [program])

  const getTender = useCallback(
    async (tenderKey: PublicKey): Promise<TenderDisplay | null> => {
      if (!program) {
        console.log("[v0] No program available for getTender")
        return null
      }

      try {
        console.log("[v0] Fetching tender from blockchain:", tenderKey.toString())

        const tenderVault = await program.account.tenderVault.fetch(tenderKey)
        const tender = tenderVault as any

        return {
          publicKey: tenderKey,
          tenderId: tender.tenderId,
          admin: tender.admin,
          contractor: tender.contractor,
          totalBudget: tender.totalBudget,
          totalDeposited: tender.totalDeposited,
          totalPaid: tender.totalPaid,
          milestones: tender.milestones || [],
          bids: tender.bids || [],
          status: Object.keys(tender.status)[0], // Convert enum to string
          // Add display fields for compatibility
          organizer: tender.admin,
          selectedContractor: tender.contractor,
          createdAt: new Date(),
          deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          title: `Тендер ${tender.tenderId}`,
          description: `Государственный тендер на сумму ${(tender.totalBudget?.toNumber() / 1000000 || 0).toFixed(0)} SOL`,
          category: "Государственные закупки",
        }
      } catch (error) {
        console.error("[v0] Failed to fetch tender:", error)
        return null
      }
    },
    [program],
  )

  const assignContractor = useCallback(
    async (tenderKey: PublicKey, contractorPublicKey: PublicKey) => {
      if (!program || !wallet.publicKey) {
        throw new Error("Wallet not connected or program not initialized")
      }

      setIsLoading(true)
      try {
        console.log("[v0] Assigning contractor on blockchain...")

        const tx = await program.methods
          .assignContractor(contractorPublicKey)
          .accounts({
            tenderVault: tenderKey,
            admin: wallet.publicKey,
          })
          .rpc()

        console.log("[v0] Contractor assigned successfully, tx:", tx)

        toast({
          title: "Подрядчик назначен",
          description: "Подрядчик успешно назначен для выполнения тендера",
        })

        return tx
      } catch (error) {
        console.error("[v0] Failed to assign contractor:", error)
        toast({
          title: "Ошибка назначения",
          description: "Не удалось назначить подрядчика",
          variant: "destructive",
        })
        throw error
      } finally {
        setIsLoading(false)
      }
    },
    [program, wallet.publicKey],
  )

  const confirmStage = useCallback(
    async (tenderKey: PublicKey, comment: string) => {
      if (!program || !wallet.publicKey) {
        throw new Error("Wallet not connected or program not initialized")
      }

      setIsLoading(true)
      try {
        console.log("[v0] Confirming stage for tender:", tenderKey.toString())
        console.log("[v0] Comment:", comment)

        const tender = await program.account.tenderVault.fetch(tenderKey)
        const tenderData = tender as any

        if (tenderData.admin.toString() !== wallet.publicKey.toString()) {
          throw new Error("Только владелец тендера может подтверждать этапы")
        }

        // Проверяем текущий статус тендера
        const currentStatus = Object.keys(tenderData.status)[0]

        if (currentStatus === "active") {
          console.log("[v0] Moving tender from active to in-progress...")

          // Проверяем, есть ли заявки
          if (!tenderData.bids || tenderData.bids.length === 0) {
            throw new Error("Нет заявок для назначения подрядчика")
          }

          // Выбираем первую заявку как подрядчика (в реальности это должен быть выбор администратора)
          const selectedContractor = tenderData.bids[0].bidder

          const tx = await program.methods
            .assignContractor(selectedContractor)
            .accounts({
              tenderVault: tenderKey,
              admin: wallet.publicKey,
            })
            .rpc()

          console.log("[v0] Contractor assigned, tx:", tx)

          toast({
            title: "Подрядчик назначен",
            description: "Подрядчик назначен и тендер переведен в статус 'В процессе'",
          })

          return tx
        } else if (currentStatus === "inProgress") {
          console.log("[v0] Processing milestone for in-progress tender...")

          // Это позволяет заказчику "подтвердить" этап путем депозита средств
          const milestoneAmount = new BN(100000000) // 0.1 SOL как пример

          const tx = await program.methods
            .depositBudget(milestoneAmount)
            .accounts({
              tenderVault: tenderKey,
              admin: wallet.publicKey,
              systemProgram: SystemProgram.programId,
            })
            .rpc()

          console.log("[v0] Budget deposited as milestone confirmation, tx:", tx)

          toast({
            title: "Этап подтвержден",
            description: "Этап подтвержден через депозит средств",
          })

          return tx
        } else {
          throw new Error("Тендер уже завершен или имеет неподходящий статус")
        }
      } catch (error) {
        console.error("[v0] Failed to confirm stage:", error)
        toast({
          title: "Ошибка подтверждения",
          description: error instanceof Error ? error.message : "Не удалось подтвердить этап",
          variant: "destructive",
        })
        throw error
      } finally {
        setIsLoading(false)
      }
    },
    [program, wallet.publicKey],
  )

  const isOwner = useCallback(
    (tenderAdmin: PublicKey): boolean => {
      if (!wallet.publicKey) return false
      return tenderAdmin.toString() === wallet.publicKey.toString()
    },
    [wallet.publicKey],
  )

  return {
    createTender,
    submitBid,
    getAllTenders,
    getTender,
    assignContractor,
    checkAndCompleteTender,
    confirmStage,
    isOwner,
    getRandomReview,
    isLoading,
    isConnected,
  }
}
