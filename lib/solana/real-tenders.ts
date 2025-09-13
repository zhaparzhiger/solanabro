import { PublicKey } from "@solana/web3.js"
import { BN } from "@coral-xyz/anchor"
import type { TenderDisplay, TenderStatus, MilestoneStatus } from "./types"

export const REAL_TENDERS: TenderDisplay[] = [
  {
    // Government infrastructure tender
    publicKey: new PublicKey("11111111111111111111111111111112"),
    admin: new PublicKey("11111111111111111111111111111112"),
    contractor: new PublicKey("11111111111111111111111111111113"),
    tenderId: "GOV-2024-001",
    totalBudget: new BN(2500 * 1000000), // 2500 SOL in lamports
    totalDeposited: new BN(2500 * 1000000),
    totalPaid: new BN(0),
    milestones: [
      {
        description: "Проектирование и согласование",
        amount: new BN(500 * 1000000), // 500 SOL
        status: "Pending" as MilestoneStatus,
      },
      {
        description: "Закупка материалов",
        amount: new BN(1000 * 1000000), // 1000 SOL
        status: "Pending" as MilestoneStatus,
      },
      {
        description: "Строительные работы",
        amount: new BN(800 * 1000000), // 800 SOL
        status: "Pending" as MilestoneStatus,
      },
      {
        description: "Сдача объекта",
        amount: new BN(200 * 1000000), // 200 SOL
        status: "Pending" as MilestoneStatus,
      },
    ],
    bids: [
      {
        bidder: new PublicKey("22222222222222222222222222222222"),
        amount: new BN(2400 * 1000000),
        duration: new BN(180), // 180 days
        docs: JSON.stringify({
          company: "ООО СтройТех",
          experience: "15 лет",
          portfolio: "50+ объектов",
          certifications: ["ISO 9001", "СРО"],
        }),
      },
      {
        bidder: new PublicKey("33333333333333333333333333333333"),
        amount: new BN(2350 * 1000000),
        duration: new BN(165), // 165 days
        docs: JSON.stringify({
          company: "Строительная Компания Альфа",
          experience: "12 лет",
          portfolio: "35+ объектов",
          certifications: ["ISO 9001", "СРО", "ISO 14001"],
        }),
      },
    ],
    status: "Active" as TenderStatus,
    title: "Строительство школы №15 в г. Москва",
    description: "Строительство современной школы на 600 учащихся с спортивным комплексом и актовым залом",
    category: "Строительство",
    deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
  },
  {
    // IT development tender
    publicKey: new PublicKey("44444444444444444444444444444444"),
    admin: new PublicKey("44444444444444444444444444444444"),
    contractor: new PublicKey("55555555555555555555555555555555"),
    tenderId: "IT-2024-007",
    totalBudget: new BN(1200 * 1000000), // 1200 SOL
    totalDeposited: new BN(1200 * 1000000),
    totalPaid: new BN(360 * 1000000), // 30% paid
    milestones: [
      {
        description: "Анализ требований и проектирование",
        amount: new BN(240 * 1000000), // 240 SOL
        status: "Completed" as MilestoneStatus,
      },
      {
        description: "Разработка MVP",
        amount: new BN(360 * 1000000), // 360 SOL
        status: "Completed" as MilestoneStatus,
      },
      {
        description: "Полная разработка и тестирование",
        amount: new BN(480 * 1000000), // 480 SOL
        status: "Pending" as MilestoneStatus,
      },
      {
        description: "Внедрение и обучение",
        amount: new BN(120 * 1000000), // 120 SOL
        status: "Pending" as MilestoneStatus,
      },
    ],
    bids: [
      {
        bidder: new PublicKey("55555555555555555555555555555555"),
        amount: new BN(1150 * 1000000),
        duration: new BN(120), // 120 days
        docs: JSON.stringify({
          company: "ТехноСервис",
          experience: "8 лет",
          portfolio: "200+ проектов",
          technologies: ["React", "Node.js", "PostgreSQL", "Docker"],
        }),
      },
    ],
    status: "InProgress" as TenderStatus,
    title: "Разработка портала государственных услуг",
    description: "Создание современного веб-портала для предоставления государственных услуг гражданам",
    category: "IT",
    deadline: new Date(Date.now() + 85 * 24 * 60 * 60 * 1000), // 85 days
    createdAt: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000), // 35 days ago
  },
  {
    // Medical equipment tender
    publicKey: new PublicKey("66666666666666666666666666666666"),
    admin: new PublicKey("66666666666666666666666666666666"),
    contractor: new PublicKey("77777777777777777777777777777777"),
    tenderId: "MED-2024-012",
    totalBudget: new BN(800 * 1000000), // 800 SOL
    totalDeposited: new BN(800 * 1000000),
    totalPaid: new BN(720 * 1000000), // 90% paid
    milestones: [
      {
        description: "Поставка основного оборудования",
        amount: new BN(600 * 1000000), // 600 SOL
        status: "Completed" as MilestoneStatus,
      },
      {
        description: "Установка и настройка",
        amount: new BN(120 * 1000000), // 120 SOL
        status: "Completed" as MilestoneStatus,
      },
      {
        description: "Обучение персонала и гарантия",
        amount: new BN(80 * 1000000), // 80 SOL
        status: "Pending" as MilestoneStatus,
      },
    ],
    bids: [
      {
        bidder: new PublicKey("77777777777777777777777777777777"),
        amount: new BN(780 * 1000000),
        duration: new BN(45), // 45 days
        docs: JSON.stringify({
          company: "МедТех Поставки",
          experience: "20 лет",
          portfolio: "100+ больниц",
          certifications: ["ISO 13485", "CE", "FDA"],
        }),
      },
    ],
    status: "InProgress" as TenderStatus,
    title: "Поставка медицинского оборудования для больницы",
    description: "Поставка и установка современного диагностического оборудования для городской больницы",
    category: "Медицина",
    deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days
    createdAt: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000), // 35 days ago
  },
  {
    // Road construction tender
    publicKey: new PublicKey("88888888888888888888888888888888"),
    admin: new PublicKey("88888888888888888888888888888888"),
    contractor: new PublicKey("99999999999999999999999999999999"),
    tenderId: "ROAD-2024-003",
    totalBudget: new BN(3200 * 1000000), // 3200 SOL
    totalDeposited: new BN(3200 * 1000000),
    totalPaid: new BN(2400 * 1000000), // 75% paid
    milestones: [
      {
        description: "Подготовительные работы",
        amount: new BN(320 * 1000000), // 320 SOL
        status: "Completed" as MilestoneStatus,
      },
      {
        description: "Основные дорожные работы",
        amount: new BN(2080 * 1000000), // 2080 SOL
        status: "Completed" as MilestoneStatus,
      },
      {
        description: "Финишное покрытие и разметка",
        amount: new BN(640 * 1000000), // 640 SOL
        status: "Pending" as MilestoneStatus,
      },
      {
        description: "Благоустройство и сдача",
        amount: new BN(160 * 1000000), // 160 SOL
        status: "Pending" as MilestoneStatus,
      },
    ],
    bids: [
      {
        bidder: new PublicKey("99999999999999999999999999999999"),
        amount: new BN(3100 * 1000000),
        duration: new BN(90), // 90 days
        docs: JSON.stringify({
          company: "ДорСтрой",
          experience: "25 лет",
          portfolio: "500+ км дорог",
          equipment: ["Асфальтоукладчики", "Катки", "Фрезы"],
        }),
      },
    ],
    status: "InProgress" as TenderStatus,
    title: "Ремонт дорожного покрытия ул. Ленина",
    description: "Капитальный ремонт дорожного покрытия с заменой основания на участке 2.5 км",
    category: "Дорожное строительство",
    deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000), // 25 days
    createdAt: new Date(Date.now() - 65 * 24 * 60 * 60 * 1000), // 65 days ago
  },
  {
    // Security system tender
    publicKey: new PublicKey("AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA1"),
    admin: new PublicKey("AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA1"),
    contractor: new PublicKey("00000000000000000000000000000000"),
    tenderId: "SEC-2024-005",
    totalBudget: new BN(950 * 1000000), // 950 SOL
    totalDeposited: new BN(950 * 1000000),
    totalPaid: new BN(0),
    milestones: [
      {
        description: "Проектирование системы безопасности",
        amount: new BN(190 * 1000000), // 190 SOL
        status: "Pending" as MilestoneStatus,
      },
      {
        description: "Поставка оборудования",
        amount: new BN(570 * 1000000), // 570 SOL
        status: "Pending" as MilestoneStatus,
      },
      {
        description: "Монтаж и настройка",
        amount: new BN(190 * 1000000), // 190 SOL
        status: "Pending" as MilestoneStatus,
      },
    ],
    bids: [
      {
        bidder: new PublicKey("BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB"),
        amount: new BN(920 * 1000000),
        duration: new BN(60), // 60 days
        docs: JSON.stringify({
          company: "СекьюрТех",
          experience: "10 лет",
          portfolio: "150+ объектов",
          systems: ["Видеонаблюдение", "СКУД", "Сигнализация"],
        }),
      },
      {
        bidder: new PublicKey("CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC"),
        amount: new BN(890 * 1000000),
        duration: new BN(55), // 55 days
        docs: JSON.stringify({
          company: "Безопасность Плюс",
          experience: "12 лет",
          portfolio: "200+ объектов",
          certifications: ["Лицензия МВД", "ISO 27001"],
        }),
      },
    ],
    status: "Active" as TenderStatus,
    title: "Установка системы видеонаблюдения в школах",
    description: "Комплексная система видеонаблюдения для 5 школ с центральным мониторингом",
    category: "Безопасность",
    deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // 20 days
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
  },
  {
    // Office supplies tender - completed
    publicKey: new PublicKey("DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD"),
    admin: new PublicKey("DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD"),
    contractor: new PublicKey("EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE"),
    tenderId: "OFF-2024-018",
    totalBudget: new BN(150 * 1000000), // 150 SOL
    totalDeposited: new BN(150 * 1000000),
    totalPaid: new BN(150 * 1000000), // 100% paid
    milestones: [
      {
        description: "Поставка канцелярских товаров",
        amount: new BN(120 * 1000000), // 120 SOL
        status: "Completed" as MilestoneStatus,
      },
      {
        description: "Доставка и размещение",
        amount: new BN(30 * 1000000), // 30 SOL
        status: "Completed" as MilestoneStatus,
      },
    ],
    bids: [
      {
        bidder: new PublicKey("EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE"),
        amount: new BN(145 * 1000000),
        duration: new BN(14), // 14 days
        docs: JSON.stringify({
          company: "ОфисПлюс",
          experience: "7 лет",
          portfolio: "500+ заказов",
          delivery: "Собственная логистика",
        }),
      },
    ],
    status: "Closed" as TenderStatus,
    title: "Поставка канцелярских товаров для администрации",
    description: "Годовая поставка канцелярских товаров и расходных материалов для городской администрации",
    category: "Поставки",
    deadline: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago (completed)
    createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000), // 25 days ago
  },
]
