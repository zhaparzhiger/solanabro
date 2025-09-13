"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { MainLayout } from "@/components/layout/main-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Plus,
  X,
  Upload,
  FileText,
  Calendar,
  DollarSign,
  Building,
  AlertCircle,
  CheckCircle,
  Shield,
  Lock,
  Wallet,
} from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { useSolana } from "@/hooks/use-solana"
import { useSolanaTenders } from "@/hooks/use-solana-tenders"
import type { CreateTenderParams } from "@/lib/solana/types"
import { toast } from "@/hooks/use-toast"

interface Milestone {
  name: string
  description: string
  percentage: string
}

export default function CreateTender() {
  const [requirements, setRequirements] = useState<string[]>([])
  const [newRequirement, setNewRequirement] = useState("")
  const [milestones, setMilestones] = useState<Milestone[]>([{ name: "", description: "", percentage: "" }])

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    organizer: "",
    budget: "",
    paymentTerms: "",
    applicationDeadline: "",
    completionDeadline: "",
    duration: "",
  })

  const { user, isAuthenticated, isLoading } = useAuth()
  const { isConnected, balance } = useSolana()
  const { createTender, isLoading: isCreatingTender } = useSolanaTenders()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push("/auth/login")
        return
      }
      if (!user?.hasKYC) {
        // Don't redirect, just show the KYC warning
        return
      }
    }
  }, [isAuthenticated, user, isLoading, router])

  const addRequirement = () => {
    if (newRequirement.trim()) {
      setRequirements([...requirements, newRequirement.trim()])
      setNewRequirement("")
    }
  }

  const removeRequirement = (index: number) => {
    setRequirements(requirements.filter((_, i) => i !== index))
  }

  const addMilestone = () => {
    setMilestones([...milestones, { name: "", description: "", percentage: "" }])
  }

  const removeMilestone = (index: number) => {
    setMilestones(milestones.filter((_, i) => i !== index))
  }

  const updateMilestone = (index: number, field: string, value: string) => {
    const updated = milestones.map((milestone, i) => (i === index ? { ...milestone, [field]: value } : milestone))
    setMilestones(updated)
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async () => {
    if (!user?.hasKYC) {
      toast({
        title: "KYC требуется",
        description: "Для создания тендера необходимо пройти KYC верификацию",
        variant: "destructive",
      })
      return
    }

    if (!isConnected) {
      toast({
        title: "Кошелек не подключен",
        description: "Подключите Solana кошелек для создания тендера",
        variant: "destructive",
      })
      return
    }

    // Validate form
    if (!formData.title || !formData.description || !formData.budget || !formData.applicationDeadline) {
      toast({
        title: "Заполните обязательные поля",
        description: "Название, описание, бюджет и дедлайн обязательны для заполнения",
        variant: "destructive",
      })
      return
    }

    // Validate milestones
    const validMilestones = milestones.filter((m) => m.name && m.description && m.percentage)
    if (validMilestones.length === 0) {
      toast({
        title: "Добавьте этапы",
        description: "Необходимо добавить хотя бы один этап выполнения",
        variant: "destructive",
      })
      return
    }

    // Check total percentage
    const totalPercentage = validMilestones.reduce((sum, m) => sum + Number.parseFloat(m.percentage || "0"), 0)
    if (Math.abs(totalPercentage - 100) > 0.01) {
      toast({
        title: "Неверная сумма процентов",
        description: "Сумма процентов всех этапов должна равняться 100%",
        variant: "destructive",
      })
      return
    }

    try {
      // Generate unique tender ID
      const tenderId = `tender_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

      // Convert milestones to blockchain format matching smart contract
      const blockchainMilestones = validMilestones.map((m) => ({
        description: `${m.name}: ${m.description}`,
        amount: (Number.parseFloat(formData.budget) * Number.parseFloat(m.percentage)) / 100,
      }))

      // Create tender parameters matching CreateTenderParams interface
      const tenderParams: CreateTenderParams = {
        tenderId,
        totalBudget: Number.parseFloat(formData.budget),
        milestones: blockchainMilestones,
        title: formData.title,
        description: formData.description,
        category: formData.category || "general",
        deadline: new Date(formData.applicationDeadline),
      }

      // Create tender on blockchain using real smart contract call
      const signature = await createTender(tenderParams)

      toast({
        title: "Тендер создан успешно!",
        description: `Тендер "${formData.title}" опубликован в блокчейне Solana. Подпись транзакции: ${signature.slice(0, 8)}...`,
      })

      // Redirect to dashboard to see the new tender
      router.push("/")
    } catch (error) {
      console.error("Failed to create tender:", error)
      // Error is already handled in the hook
    }
  }

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Загрузка...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (!isAuthenticated) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <Lock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <CardTitle>Требуется авторизация</CardTitle>
              <CardDescription>Для создания тендеров необходимо войти в систему</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" onClick={() => router.push("/auth/login")}>
                Войти в систему
              </Button>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Создать тендер</h1>
            <p className="text-muted-foreground">Опубликуйте новый государственный тендер на блокчейне</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="bg-transparent">
              Сохранить черновик
            </Button>
            <Button
              className="gap-2"
              onClick={handleSubmit}
              disabled={!user?.hasKYC || !isConnected || isCreatingTender}
            >
              <Shield className="w-4 h-4" />
              {isCreatingTender ? "Создание..." : "Опубликовать тендер"}
            </Button>
          </div>
        </div>

        {!user?.hasKYC && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <div>
                <strong>KYC верификация требуется</strong>
                <br />
                Для создания тендеров необходимо пройти верификацию личности в разделе профиля
              </div>
              <Button
                variant="outline"
                size="sm"
                className="ml-4 bg-transparent"
                onClick={() => router.push("/profile?tab=kyc")}
              >
                Пройти KYC
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {user?.hasKYC && !isConnected && (
          <Alert variant="destructive">
            <Wallet className="h-4 w-4" />
            <AlertDescription>
              <strong>Подключите Solana кошелек</strong>
              <br />
              Для создания тендеров в блокчейне необходимо подключить кошелек
            </AlertDescription>
          </Alert>
        )}

        {user?.hasKYC && isConnected && (
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Готов к созданию тендера</strong> - KYC пройден, кошелек подключен (Баланс:{" "}
              {(balance?.sol || 0).toFixed(4)} SOL)
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            <div className={!user?.hasKYC || !isConnected ? "opacity-50 pointer-events-none" : ""}>
              {/* Basic Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Основная информация
                  </CardTitle>
                  <CardDescription>Заполните базовые данные о тендере</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Название тендера *</Label>
                    <Input
                      id="title"
                      placeholder="Например: Строительство школы №15 в Центральном районе"
                      className="text-balance"
                      value={formData.title}
                      onChange={(e) => handleInputChange("title", e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Подробное описание *</Label>
                    <Textarea
                      id="description"
                      placeholder="Детальное описание работ, требований и ожидаемых результатов..."
                      rows={4}
                      className="text-pretty"
                      value={formData.description}
                      onChange={(e) => handleInputChange("description", e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="category">Категория *</Label>
                      <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Выберите категорию" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="construction">Строительство</SelectItem>
                          <SelectItem value="it">IT и цифровизация</SelectItem>
                          <SelectItem value="medicine">Медицина и здравоохранение</SelectItem>
                          <SelectItem value="education">Образование</SelectItem>
                          <SelectItem value="infrastructure">Инфраструктура</SelectItem>
                          <SelectItem value="supplies">Поставки товаров</SelectItem>
                          <SelectItem value="services">Услуги</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="organizer">Организация-заказчик *</Label>
                      <Select
                        value={formData.organizer}
                        onValueChange={(value) => handleInputChange("organizer", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Выберите организацию" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="education">Министерство образования</SelectItem>
                          <SelectItem value="health">Министерство здравоохранения</SelectItem>
                          <SelectItem value="transport">Министерство транспорта</SelectItem>
                          <SelectItem value="digital">Министерство цифрового развития</SelectItem>
                          <SelectItem value="admin">Администрация города</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Financial Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5" />
                    Финансовые условия
                  </CardTitle>
                  <CardDescription>Бюджет и условия оплаты</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="budget">Максимальный бюджет (SOL) *</Label>
                      <Input
                        id="budget"
                        type="number"
                        placeholder="1000"
                        value={formData.budget}
                        onChange={(e) => handleInputChange("budget", e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="payment">Условия оплаты</Label>
                      <Select
                        value={formData.paymentTerms}
                        onValueChange={(value) => handleInputChange("paymentTerms", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Выберите условия" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="full">Полная оплата по завершении</SelectItem>
                          <SelectItem value="milestones">Поэтапная оплата</SelectItem>
                          <SelectItem value="advance">Предоплата 30%</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="currency-note">Примечание</Label>
                    <p className="text-sm text-muted-foreground">
                      Средства будут заблокированы в смарт-контракте эскроу и выплачены автоматически после
                      подтверждения выполнения работ
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Timeline */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Временные рамки
                  </CardTitle>
                  <CardDescription>Сроки подачи заявок и выполнения работ</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="application-deadline">Дедлайн подачи заявок *</Label>
                      <Input
                        id="application-deadline"
                        type="date"
                        value={formData.applicationDeadline}
                        onChange={(e) => handleInputChange("applicationDeadline", e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="completion-deadline">Срок выполнения работ *</Label>
                      <Input
                        id="completion-deadline"
                        type="date"
                        value={formData.completionDeadline}
                        onChange={(e) => handleInputChange("completionDeadline", e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="duration">Ожидаемая длительность</Label>
                    <Input
                      id="duration"
                      placeholder="Например: 3 месяца, 45 рабочих дней"
                      value={formData.duration}
                      onChange={(e) => handleInputChange("duration", e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Requirements */}
              <Card>
                <CardHeader>
                  <CardTitle>Требования к подрядчикам</CardTitle>
                  <CardDescription>Укажите обязательные требования для участия в тендере</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Добавить требование..."
                      value={newRequirement}
                      onChange={(e) => setNewRequirement(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && addRequirement()}
                    />
                    <Button onClick={addRequirement} size="sm">
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {requirements.map((req, index) => (
                      <Badge key={index} variant="secondary" className="gap-1">
                        {req}
                        <button onClick={() => removeRequirement(index)} className="ml-1">
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <Label>Предустановленные требования</Label>
                    <div className="space-y-2">
                      {[
                        "Опыт работы от 3 лет",
                        "Наличие лицензии",
                        "Страхование ответственности",
                        "Положительные отзывы",
                        "Финансовые гарантии",
                      ].map((req) => (
                        <div key={req} className="flex items-center space-x-2">
                          <Checkbox id={req} />
                          <Label htmlFor={req} className="text-sm">
                            {req}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Milestones */}
              <Card>
                <CardHeader>
                  <CardTitle>Этапы выполнения</CardTitle>
                  <CardDescription>Разбейте проект на этапы для поэтапной оплаты</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {milestones.map((milestone, index) => (
                    <div key={index} className="p-4 border border-border rounded-lg space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">Этап {index + 1}</h4>
                        {milestones.length > 1 && (
                          <Button variant="ghost" size="sm" onClick={() => removeMilestone(index)}>
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <Input
                          placeholder="Название этапа"
                          value={milestone.name}
                          onChange={(e) => updateMilestone(index, "name", e.target.value)}
                        />
                        <Input
                          placeholder="Описание"
                          value={milestone.description}
                          onChange={(e) => updateMilestone(index, "description", e.target.value)}
                        />
                        <Input
                          placeholder="% от бюджета"
                          type="number"
                          value={milestone.percentage}
                          onChange={(e) => updateMilestone(index, "percentage", e.target.value)}
                        />
                      </div>
                    </div>
                  ))}
                  <Button variant="outline" onClick={addMilestone} className="w-full bg-transparent">
                    <Plus className="w-4 h-4 mr-2" />
                    Добавить этап
                  </Button>

                  {milestones.length > 0 && (
                    <div className="p-3 bg-muted rounded-lg">
                      <div className="text-sm">
                        <span className="text-muted-foreground">Общий процент: </span>
                        <span
                          className={`font-medium ${
                            Math.abs(
                              milestones.reduce((sum, m) => sum + Number.parseFloat(m.percentage || "0"), 0) - 100,
                            ) < 0.01
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {milestones.reduce((sum, m) => sum + Number.parseFloat(m.percentage || "0"), 0).toFixed(1)}%
                        </span>
                        <span className="text-muted-foreground"> (должно быть 100%)</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Documents */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="w-5 h-5" />
                    Документы и приложения
                  </CardTitle>
                  <CardDescription>Загрузите техническое задание и дополнительные материалы</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                    <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground mb-2">Перетащите файлы или нажмите для выбора</p>
                    <Button variant="outline" size="sm" className="bg-transparent">
                      Выбрать файлы
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2">
                      Поддерживаются: PDF, DOC, DOCX, XLS, XLSX (до 10 МБ)
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Статус создания</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm">
                  <span className="text-muted-foreground">KYC статус:</span>
                  <div className="flex items-center gap-2 mt-1">
                    {user?.hasKYC ? (
                      <>
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="font-medium text-green-600">Верифицирован</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 text-red-500" />
                        <span className="font-medium text-red-600">Требуется KYC</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="text-sm">
                  <span className="text-muted-foreground">Кошелек:</span>
                  <div className="flex items-center gap-2 mt-1">
                    {isConnected ? (
                      <>
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="font-medium text-green-600">Подключен</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 text-red-500" />
                        <span className="font-medium text-red-600">Не подключен</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="text-sm">
                  <span className="text-muted-foreground">Статус:</span>
                  <span className="ml-2 font-medium">Черновик</span>
                </div>
                <div className="text-sm">
                  <span className="text-muted-foreground">Категория:</span>
                  <span className="ml-2 font-medium">{formData.category || "Не выбрана"}</span>
                </div>
                <div className="text-sm">
                  <span className="text-muted-foreground">Бюджет:</span>
                  <span className="ml-2 font-medium">{formData.budget ? `${formData.budget} SOL` : "Не указан"}</span>
                </div>
                <div className="text-sm">
                  <span className="text-muted-foreground">Дедлайн:</span>
                  <span className="ml-2 font-medium">{formData.applicationDeadline || "Не указан"}</span>
                </div>
              </CardContent>
            </Card>

            {/* Blockchain Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Блокчейн информация
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Смарт-контракт готов</span>
                </div>
                <div className="flex items-center gap-2">
                  {isConnected ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-yellow-500" />
                  )}
                  <span>Кошелек {isConnected ? "подключен" : "требуется"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-yellow-500" />
                  <span>Ожидает публикации</span>
                </div>
                <div className="text-xs text-muted-foreground mt-3">
                  После публикации тендер будет записан в блокчейн Solana с неизменяемыми метаданными
                </div>
              </CardContent>
            </Card>

            {/* AI Analysis */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">AI Анализ</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="font-medium text-green-800">Рекомендации готовы</span>
                  </div>
                  <p className="text-green-700">
                    Заполните все обязательные поля для получения AI-анализа справедливости условий тендера
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Help */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Нужна помощь?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                  <FileText className="w-4 h-4 mr-2" />
                  Руководство по созданию
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                  <Building className="w-4 h-4 mr-2" />
                  Примеры тендеров
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
