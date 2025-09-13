"use client"

import { useState, useEffect } from "react"
import { MainLayout } from "@/components/layout/main-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  User,
  Shield,
  Upload,
  CheckCircle,
  AlertCircle,
  FileText,
  Building,
  Star,
  ExternalLink,
  Wallet,
  History,
} from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { useSolana } from "@/hooks/use-solana"

export default function Profile() {
  const { user, updateKYC } = useAuth()
  const { tenders, balance, isConnected } = useSolana()
  const [kycStatus, setKycStatus] = useState("pending") // pending, verified, rejected
  const [walletConnected, setWalletConnected] = useState(true)
  const [uploadedDocuments, setUploadedDocuments] = useState<{ [key: string]: string[] }>({})
  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    organization: "",
    address: "",
    inn: "",
    ogrn: "",
    kpp: "",
    founded: "",
    description: "",
  })

  const totalTenders = tenders.length
  const activeTenders = tenders.filter((t) => t.status === "InProgress").length
  const completedTenders = tenders.filter((t) => t.status === "Closed").length

  const userStats = {
    totalTenders,
    activeTenders,
    completedTenders,
    averageRating: totalTenders > 0 ? 4.5 : 0, // Базовый рейтинг если есть тендеры
    totalEarned: isConnected ? `${(balance?.sol || 0).toFixed(0)} SOL` : "0 SOL",
    successRate: totalTenders > 0 ? Math.round((completedTenders / totalTenders) * 100) : 0,
  }

  const recentActivity = tenders.slice(0, 3).map((tender, index) => ({
    type:
      tender.status === "Closed"
        ? "tender_completed"
        : tender.status === "InProgress"
          ? "tender_won"
          : "application_submitted",
    title: `${tender.status === "Closed" ? "Завершил" : tender.status === "InProgress" ? "Выиграл" : "Подал заявку"}: ${tender.title}`,
    date: tender.deadline.toLocaleDateString(),
    amount: `${(tender.totalBudget?.toNumber() / 1000000 || 0).toFixed(0)} SOL`,
  }))

  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: "",
        organization: user.organization || "",
        address: "",
        inn: "",
        ogrn: "",
        kpp: "",
        founded: "",
        description: "",
      })

      setKycStatus(user.hasKYC ? "verified" : "pending")

      // Load uploaded documents from localStorage
      const savedDocuments = localStorage.getItem(`kyc_documents_${user.email}`)
      if (savedDocuments) {
        setUploadedDocuments(JSON.parse(savedDocuments))
      }
    }
  }, [user])

  const handleFileUpload = (documentType: string, files: FileList | null) => {
    if (!files || !user) return

    const filePromises = Array.from(files).map((file) => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader()
        reader.onload = (e) => {
          resolve(e.target?.result as string)
        }
        reader.readAsDataURL(file)
      })
    })

    Promise.all(filePromises).then((fileDataUrls) => {
      const newDocuments = {
        ...uploadedDocuments,
        [documentType]: [...(uploadedDocuments[documentType] || []), ...fileDataUrls],
      }

      setUploadedDocuments(newDocuments)
      localStorage.setItem(`kyc_documents_${user.email}`, JSON.stringify(newDocuments))
    })
  }

  const handleKYCSubmit = () => {
    if (user && Object.keys(uploadedDocuments).length >= 2) {
      setKycStatus("verified")
      updateKYC(true)
    }
  }

  const handleSaveProfile = () => {
    if (user) {
      const userData = JSON.parse(localStorage.getItem(`user_${user.email}`) || "{}")
      const updatedUserData = {
        ...userData,
        ...profileData,
      }
      localStorage.setItem(`user_${user.email}`, JSON.stringify(updatedUserData))
    }
  }

  if (!user) {
    return (
      <MainLayout>
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Пожалуйста, войдите в систему для просмотра профиля.</AlertDescription>
        </Alert>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Профиль пользователя</h1>
            <p className="text-muted-foreground">Управление аккаунтом и верификация KYC</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2 bg-transparent">
              <ExternalLink className="w-4 h-4" />
              Обозреватель Solana
            </Button>
          </div>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="profile">Профиль</TabsTrigger>
            <TabsTrigger value="kyc">KYC Верификация</TabsTrigger>
            <TabsTrigger value="wallet">Кошелек</TabsTrigger>
            <TabsTrigger value="activity">Активность</TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Profile Info */}
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="w-5 h-5" />
                      Основная информация
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">Имя</Label>
                        <Input
                          id="firstName"
                          value={profileData.firstName}
                          onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Фамилия</Label>
                        <Input
                          id="lastName"
                          value={profileData.lastName}
                          onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={profileData.email}
                          onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Телефон</Label>
                        <Input
                          id="phone"
                          value={profileData.phone}
                          onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="company">Организация</Label>
                      <Input
                        id="company"
                        value={profileData.organization}
                        onChange={(e) => setProfileData({ ...profileData, organization: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="address">Адрес</Label>
                      <Textarea
                        id="address"
                        value={profileData.address}
                        onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                      />
                    </div>
                    <Button className="w-full" onClick={handleSaveProfile}>
                      Сохранить изменения
                    </Button>
                  </CardContent>
                </Card>

                {/* Company Info */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Building className="w-5 h-5" />
                      Информация о компании
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="inn">ИНН</Label>
                        <Input
                          id="inn"
                          value={profileData.inn}
                          onChange={(e) => setProfileData({ ...profileData, inn: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="ogrn">ОГРН</Label>
                        <Input
                          id="ogrn"
                          value={profileData.ogrn}
                          onChange={(e) => setProfileData({ ...profileData, ogrn: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="kpp">КПП</Label>
                        <Input
                          id="kpp"
                          value={profileData.kpp}
                          onChange={(e) => setProfileData({ ...profileData, kpp: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="founded">Год основания</Label>
                        <Input
                          id="founded"
                          value={profileData.founded}
                          onChange={(e) => setProfileData({ ...profileData, founded: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Описание деятельности</Label>
                      <Textarea
                        id="description"
                        value={profileData.description}
                        onChange={(e) => setProfileData({ ...profileData, description: e.target.value })}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Stats Sidebar */}
              <div className="space-y-6">
                {/* Status Card */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="w-5 h-5" />
                      Статус аккаунта
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-2">
                      {kycStatus === "verified" ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-yellow-500" />
                      )}
                      <span className="font-medium">
                        {kycStatus === "verified" ? "Верифицирован" : "Ожидает верификации"}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Профиль заполнен</span>
                        <span>85%</span>
                      </div>
                      <Progress value={85} className="h-2" />
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Email подтвержден</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Телефон подтвержден</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {kycStatus === "verified" ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-yellow-500" />
                        )}
                        <span>{kycStatus === "verified" ? "KYC подтвержден" : "KYC в обработке"}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Stats Card */}
                <Card>
                  <CardHeader>
                    <CardTitle>Статистика</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Всего тендеров:</span>
                      <span className="font-medium">{userStats.totalTenders}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Активных:</span>
                      <span className="font-medium text-primary">{userStats.activeTenders}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Завершенных:</span>
                      <span className="font-medium">{userStats.completedTenders}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Рейтинг:</span>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span className="font-medium">{userStats.averageRating}</span>
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Успешность:</span>
                      <span className="font-medium text-green-600">{userStats.successRate}%</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* KYC Tab */}
          <TabsContent value="kyc" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  KYC Верификация
                </CardTitle>
                <CardDescription>
                  Загрузите документы для подтверждения личности и получения доступа к созданию тендеров
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* KYC Status */}
                <div className="p-4 border border-border rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    {kycStatus === "verified" ? (
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    ) : kycStatus === "pending" ? (
                      <AlertCircle className="w-6 h-6 text-yellow-500" />
                    ) : (
                      <AlertCircle className="w-6 h-6 text-red-500" />
                    )}
                    <div>
                      <h3 className="font-medium">
                        {kycStatus === "verified"
                          ? "Верификация пройдена"
                          : kycStatus === "pending"
                            ? "Документы на проверке"
                            : "Требуется дополнительная проверка"}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {kycStatus === "verified"
                          ? "Вы можете создавать тендеры и подавать заявки"
                          : kycStatus === "pending"
                            ? "Проверка займет 1-3 рабочих дня"
                            : "Пожалуйста, загрузите корректные документы"}
                      </p>
                    </div>
                  </div>
                  {kycStatus === "pending" && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Прогресс проверки</span>
                        <span>65%</span>
                      </div>
                      <Progress value={65} className="h-2" />
                    </div>
                  )}
                </div>

                {/* Document Upload */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { key: "passport", title: "Паспорт", description: "Основная страница и страница с пропиской" },
                    { key: "inn", title: "ИНН", description: "Справка о постановке на налоговый учет" },
                    { key: "licenses", title: "Лицензии", description: "Профессиональные лицензии и сертификаты" },
                    { key: "bank", title: "Банковские реквизиты", description: "Справка из банка или выписка" },
                  ].map((docType) => (
                    <Card key={docType.key}>
                      <CardHeader>
                        <CardTitle className="text-base">{docType.title}</CardTitle>
                        <CardDescription>{docType.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                          <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                          <p className="text-sm text-muted-foreground">Перетащите файлы или нажмите для выбора</p>
                          <input
                            type="file"
                            multiple
                            accept="image/*,.pdf"
                            onChange={(e) => handleFileUpload(docType.key, e.target.files)}
                            className="hidden"
                            id={`upload-${docType.key}`}
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-2 bg-transparent"
                            onClick={() => document.getElementById(`upload-${docType.key}`)?.click()}
                          >
                            Выбрать файлы
                          </Button>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          {uploadedDocuments[docType.key]?.length > 0 ? (
                            <>
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              <span>{uploadedDocuments[docType.key].length} файл(ов) загружено</span>
                            </>
                          ) : (
                            <>
                              <AlertCircle className="w-4 h-4 text-yellow-500" />
                              <span>Документы не загружены</span>
                            </>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <Button
                  className="w-full"
                  disabled={kycStatus === "verified" || Object.keys(uploadedDocuments).length < 2}
                  onClick={handleKYCSubmit}
                >
                  {kycStatus === "verified" ? "Верификация пройдена" : "Отправить на проверку"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Wallet Tab */}
          <TabsContent value="wallet" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="w-5 h-5" />
                  Solana Кошелек
                </CardTitle>
                <CardDescription>Управление подключенным кошельком и транзакциями</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Wallet Status */}
                <div className="p-4 border border-border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {walletConnected ? (
                        <CheckCircle className="w-6 h-6 text-green-500" />
                      ) : (
                        <AlertCircle className="w-6 h-6 text-red-500" />
                      )}
                      <div>
                        <h3 className="font-medium">
                          {walletConnected ? "Кошелек подключен" : "Кошелек не подключен"}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {walletConnected ? "Phantom Wallet" : "Подключите кошелек для участия в тендерах"}
                        </p>
                      </div>
                    </div>
                    <Button variant={walletConnected ? "outline" : "default"} className="bg-transparent">
                      {walletConnected ? "Отключить" : "Подключить"}
                    </Button>
                  </div>
                </div>

                {walletConnected && (
                  <>
                    {/* Wallet Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Card>
                        <CardContent className="p-4">
                          <div className="space-y-2">
                            <div className="text-sm text-muted-foreground">Адрес кошелька</div>
                            <div className="font-mono text-sm break-all">
                              7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU
                            </div>
                            <Button variant="outline" size="sm" className="w-full bg-transparent">
                              Копировать адрес
                            </Button>
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardContent className="p-4">
                          <div className="space-y-2">
                            <div className="text-sm text-muted-foreground">Баланс</div>
                            <div className="text-2xl font-bold">{userStats.totalEarned}</div>
                            <div className="text-sm text-muted-foreground">≈ $45,678 USD</div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Recent Transactions */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Последние транзакции</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {[
                            {
                              type: "received",
                              amount: "+2,500 SOL",
                              description: "Выплата за тендер T001",
                              date: "2024-01-15",
                              hash: "5KJp89...",
                            },
                            {
                              type: "sent",
                              amount: "-0.01 SOL",
                              description: "Комиссия за подачу заявки",
                              date: "2024-01-12",
                              hash: "3Hg67k...",
                            },
                            {
                              type: "received",
                              amount: "+800 SOL",
                              description: "Выплата за тендер T003",
                              date: "2024-01-10",
                              hash: "9Mn34x...",
                            },
                          ].map((tx, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-3 border border-border rounded-lg"
                            >
                              <div className="flex items-center gap-3">
                                <div
                                  className={`w-2 h-2 rounded-full ${
                                    tx.type === "received" ? "bg-green-500" : "bg-red-500"
                                  }`}
                                />
                                <div>
                                  <div className="font-medium text-sm">{tx.description}</div>
                                  <div className="text-xs text-muted-foreground">
                                    {tx.date} • {tx.hash}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <div
                                  className={`font-medium ${
                                    tx.type === "received" ? "text-green-600" : "text-red-600"
                                  }`}
                                >
                                  {tx.amount}
                                </div>
                                <Button variant="ghost" size="sm" className="h-auto p-0 text-xs">
                                  <ExternalLink className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Activity Tab */}
          <TabsContent value="activity" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="w-5 h-5" />
                  История активности
                </CardTitle>
                <CardDescription>Ваши действия на платформе</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 border border-border rounded-lg">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        {activity.type === "tender_won" && <CheckCircle className="w-4 h-4 text-green-500" />}
                        {activity.type === "application_submitted" && <FileText className="w-4 h-4 text-blue-500" />}
                        {activity.type === "tender_completed" && <Star className="w-4 h-4 text-yellow-500" />}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{activity.title}</h4>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span>{activity.date}</span>
                          <span className="font-medium text-primary">{activity.amount}</span>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  )
}
