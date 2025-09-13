interface CompletedTender {
  tenderId: string
  title: string
  description: string
  category: string
  totalBudget: number
  bids: any[]
  completedAt: Date
  aiReview: string
  selectedContractor: string
  contractorReason: string
  contractorPublicKey: string
  clientPublicKey: string
}

// Generate fake but realistic AI reviews
const generateAIReview = (tender: any, selectedBid: any): { review: string; reason: string } => {
  const reviews = [
    {
      review:
        "Отличное выполнение проекта! Подрядчик продемонстрировал высокий профессионализм, соблюдал все сроки и превзошел ожидания по качеству работ. Коммуникация была на высшем уровне.",
      reason: "Выбран за лучшее соотношение цены и качества, а также за впечатляющее портфолио аналогичных проектов.",
    },
    {
      review:
        "Проект завершен успешно с небольшими задержками. Качество работ соответствует требованиям, подрядчик оперативно решал возникающие вопросы и предоставлял регулярные отчеты.",
      reason: "Выбран за конкурентную цену и опыт работы с государственными заказами.",
    },
    {
      review:
        "Превосходная работа! Подрядчик не только выполнил все требования, но и предложил дополнительные улучшения. Проект сдан досрочно с высоким качеством исполнения.",
      reason: "Выбран за инновационный подход и готовность предложить дополнительную ценность.",
    },
    {
      review:
        "Хорошее качество выполнения работ. Подрядчик соблюдал технические требования и сроки. Есть небольшие замечания по документации, но в целом результат удовлетворительный.",
      reason: "Выбран за надежность и проверенный опыт в данной сфере.",
    },
  ]

  return reviews[Math.floor(Math.random() * reviews.length)]
}

export const saveCompletedTender = (tender: any) => {
  const selectedBid = tender.bids[Math.floor(Math.random() * tender.bids.length)]
  const aiData = generateAIReview(tender, selectedBid)

  const generatePublicKey = () => {
    const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz123456789"
    let result = ""
    for (let i = 0; i < 44; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return result
  }

  const completedTender: CompletedTender = {
    tenderId: tender.tenderId,
    title: tender.title,
    description: tender.description,
    category: tender.category,
    totalBudget: tender.totalBudget?.toNumber() || tender.budget || 0,
    bids: tender.bids,
    completedAt: new Date(),
    aiReview: aiData.review,
    selectedContractor: selectedBid?.bidder?.toString() || "Неизвестен",
    contractorReason: aiData.reason,
    contractorPublicKey: selectedBid?.bidder?.toString() || generatePublicKey(),
    clientPublicKey: tender.admin?.toString() || tender.organizer?.toString() || generatePublicKey(),
  }

  const existing = getCompletedTenders()
  const updated = [...existing, completedTender]
  localStorage.setItem("completed_tenders", JSON.stringify(updated))

  console.log("[v0] Saved completed tender to localStorage:", completedTender.tenderId)
}

export const getCompletedTenders = (): CompletedTender[] => {
  const stored = localStorage.getItem("completed_tenders")
  return stored ? JSON.parse(stored) : []
}

export const checkAndCompleteTender = (tender: any) => {
  const bidCount = tender.bids?.length || 0
  console.log(`[v0] Checking tender ${tender.tenderId}: ${bidCount} bids`)

  if (bidCount >= 5) {
    // Check if already completed
    const completed = getCompletedTenders()
    const alreadyCompleted = completed.some((ct) => ct.tenderId === tender.tenderId)

    if (!alreadyCompleted) {
      console.log(`[v0] Auto-completing tender ${tender.tenderId} with ${bidCount} bids`)
      saveCompletedTender(tender)
      return true
    }
  }
  return false
}
