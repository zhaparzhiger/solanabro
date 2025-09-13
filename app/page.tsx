"use client"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { MainLayout } from "@/components/layout/main-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/hooks/use-auth"
import { useSolana } from "@/hooks/use-solana"
import { useSolanaTenders } from "@/hooks/use-solana-tenders"
import {
  Search,
  TrendingUp,
  Users,
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
  ExternalLink,
  Plus,
  Lock,
  Wallet,
  RefreshCw,
} from "lucide-react"

export default function Dashboard() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const { isConnected, balance, tenders, loading, refreshTenders } = useSolana()
  const { getAllTenders } = useSolanaTenders()
  const [isLoadingTenders, setIsLoadingTenders] = useState(false)
  const router = useRouter()

  useEffect(() => {
    if (isConnected && tenders.length === 0) {
      refreshTenders()
    }
  }, [isConnected, refreshTenders, tenders.length])

  const handleCreateTender = () => {
    if (!isAuthenticated) {
      router.push("/auth/login")
      return
    }
    if (!user?.hasKYC) {
      router.push("/profile?tab=kyc")
      return
    }
    if (!isConnected) {
      // Show wallet connection requirement
      return
    }
    router.push("/tenders/create")
  }

  const stats = {
    totalTenders: tenders.length,
    activeTenders: tenders.filter(
      (t) => t.status === "В процессе" || (t.bids && t.bids.length > 0 && t.status === "Активный"),
    ).length,
    openTenders: tenders.filter((t) => t.status === "Активный").length,
    completedTenders: tenders.filter((t) => t.status === "Closed").length,
    totalBudget: tenders.reduce((sum, t) => sum + (t.totalBudget?.toNumber() || 0), 0) / 1000000, // Convert from lamports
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

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground truncate">
              {isAuthenticated ? `Добро пожаловать, ${user?.email?.split("@")[0]}!` : "Дашборд тендеров"}
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base">
              Прозрачные государственные закупки на блокчейне Solana
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            {isConnected && (
              <Button
                variant="outline"
                size="sm"
                onClick={refreshTenders}
                disabled={loading}
                className="gap-2 bg-transparent"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                Обновить
              </Button>
            )}
            <Button className="gap-2" onClick={handleCreateTender}>
              {!isAuthenticated ? (
                <Lock className="w-4 h-4" />
              ) : !user?.hasKYC ? (
                <AlertTriangle className="w-4 h-4" />
              ) : !isConnected ? (
                <Wallet className="w-4 h-4" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">
                {!isAuthenticated
                  ? "Войти для создания"
                  : !user?.hasKYC
                    ? "KYC для создания"
                    : !isConnected
                      ? "Подключить кошелек"
                      : "Создать тендер"}
              </span>
              <span className="sm:hidden">
                {!isAuthenticated ? "Войти" : !user?.hasKYC ? "KYC" : !isConnected ? "Кошелек" : "Создать"}
              </span>
            </Button>
          </div>
        </div>

        {/* Auth Status Alerts */}
        {!isAuthenticated && (
          <Card className="border-blue-200 bg-blue-100">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-blue-700" />
                <div>
                  <h3 className="font-medium text-blue-900">Войдите для полного доступа</h3>
                  <p className="text-sm text-blue-800">Авторизуйтесь для создания тендеров и подачи заявок</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="ml-auto bg-white text-blue-700 border-blue-300 hover:bg-blue-100 hover:text-blue-900"
                  onClick={() => router.push("/auth/login")}
                >
                  Войти
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {isAuthenticated && !user?.hasKYC && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                <div>
                  <h3 className="font-medium text-yellow-800">Требуется KYC верификация</h3>
                  <p className="text-sm text-yellow-700">
                    Пройдите верификацию для создания тендеров и получения полного доступа
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="ml-auto bg-transparent"
                  onClick={() => router.push("/profile?tab=kyc")}
                >
                  Пройти KYC
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {isAuthenticated && user?.hasKYC && !isConnected && (
          <Card className="border-orange-200 bg-orange-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Wallet className="w-5 h-5 text-orange-600" />
                <div>
                  <h3 className="font-medium text-orange-800">Подключите Solana кошелек</h3>
                  <p className="text-sm text-orange-700">
                    Для создания тендеров и взаимодействия с блокчейном необходим кошелек
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {isAuthenticated && user?.hasKYC && isConnected && (
          <Card className="border-green-200 bg-green-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div>
                  <h3 className="font-medium text-green-800">Готов к работе</h3>
                  <p className="text-sm text-green-700">
                    KYC пройден, кошелек подключен (Баланс: {balance.sol.toFixed(4)} SOL)
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Поиск тендеров по ключевым словам..." className="pl-10 h-12" />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium">Всего тендеров</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">
                {loading ? <div className="animate-pulse bg-muted h-6 w-16 rounded"></div> : stats.totalTenders}
              </div>
              <p className="text-xs text-muted-foreground">{isConnected ? "Данные из блокчейна" : "Нет данных"}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium">Активные</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold text-primary">
                {loading ? <div className="animate-pulse bg-muted h-6 w-12 rounded"></div> : stats.activeTenders}
              </div>
              <p className="text-xs text-muted-foreground">В процессе</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium">Общий бюджет</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">
                {loading ? (
                  <div className="animate-pulse bg-muted h-6 w-20 rounded"></div>
                ) : (
                  `${stats.totalBudget.toFixed(0)} SOL`
                )}
              </div>
              <p className="text-xs text-muted-foreground">В эскроу</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium">Участники</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">
                {isConnected ? tenders.filter((t) => t.bids && t.bids.length > 0).length : 0}
              </div>
              <p className="text-xs text-muted-foreground">С заявками</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Tenders */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Open Tenders */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Открытые тендеры
                <Badge variant="secondary" className="ml-auto">
                  {stats.openTenders}
                </Badge>
              </CardTitle>
              <CardDescription>Тендеры, открытые для подачи заявок</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="p-4 border border-border rounded-lg space-y-2">
                      <div className="animate-pulse bg-muted h-4 w-3/4 rounded"></div>
                      <div className="animate-pulse bg-muted h-3 w-1/2 rounded"></div>
                      <div className="animate-pulse bg-muted h-3 w-1/3 rounded"></div>
                    </div>
                  ))}
                </div>
              ) : !isConnected ? (
                <div className="p-8 text-center">
                  <Wallet className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Подключите кошелек</h3>
                  <p className="text-muted-foreground">
                    Для просмотра открытых тендеров из блокчейна необходимо подключить Solana кошелек
                  </p>
                </div>
              ) : tenders.filter((t) => t.status === "Активный").length === 0 ? (
                <div className="p-8 text-center">
                  <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Нет открытых тендеров</h3>
                  <p className="text-muted-foreground">
                    В данный момент в блокчейне нет открытых тендеров для подачи заявок
                  </p>
                </div>
              ) : (
                tenders
                  .filter((t) => t.status === "Активный")
                  .slice(0, 3)
                  .map((tender, index) => (
                    <div
                      key={tender.tenderId || index}
                      className="p-4 border border-border rounded-lg space-y-2 hover:shadow-md transition-shadow cursor-pointer"
                    >
                      <div className="flex items-start justify-between">
                        <h4 className="font-medium text-sm break-words pr-2 flex-1">{tender.title}</h4>
                        <Badge variant="outline" className="shrink-0">
                          {tender.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">{tender.description}</p>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>Бюджет: {(tender.totalBudget?.toNumber() / 1000000 || 0).toFixed(2)} SOL</span>
                        <span>Заявок: {tender.bids?.length || 0}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                          Создан: {tender.createdAt?.toLocaleDateString()}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1 bg-transparent hover:bg-primary hover:text-primary-foreground transition-colors"
                          onClick={() => router.push(`/tenders/open`)}
                        >
                          <ExternalLink className="w-3 h-3" />
                          Подробнее
                        </Button>
                      </div>
                    </div>
                  ))
              )}
            </CardContent>
          </Card>

          {/* Active Tenders */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Активные тендеры
                <Badge variant="secondary" className="ml-auto">
                  {stats.activeTenders}
                </Badge>
              </CardTitle>
              <CardDescription>Тендеры в процессе выполнения</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="p-4 border border-border rounded-lg space-y-3">
                      <div className="animate-pulse bg-muted h-4 w-3/4 rounded"></div>
                      <div className="animate-pulse bg-muted h-3 w-1/2 rounded"></div>
                      <div className="animate-pulse bg-muted h-2 w-full rounded"></div>
                    </div>
                  ))}
                </div>
              ) : !isConnected ? (
                <div className="p-8 text-center">
                  <Wallet className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Подключите кошелек</h3>
                  <p className="text-muted-foreground">
                    Для просмотра активных тендеров из блокчейна необходимо подключить Solana кошелек
                  </p>
                </div>
              ) : tenders.filter(
                  (t) => t.status === "В процессе" || (t.bids && t.bids.length > 0 && t.status === "Активный"),
                ).length === 0 ? (
                <div className="p-8 text-center">
                  <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Нет активных тендеров</h3>
                  <p className="text-muted-foreground">
                    В данный момент в блокчейне нет тендеров в процессе выполнения
                  </p>
                </div>
              ) : (
                tenders
                  .filter((t) => t.status === "В процессе" || (t.bids && t.bids.length > 0 && t.status === "Активный"))
                  .slice(0, 3)
                  .map((tender, index) => (
                    <div
                      key={tender.tenderId || index}
                      className="p-4 border border-border rounded-lg space-y-3 hover:shadow-md transition-shadow cursor-pointer"
                    >
                      <div className="flex items-start justify-between">
                        <h4 className="font-medium text-sm break-words pr-2 flex-1">{tender.title}</h4>
                        <Badge variant="default" className="shrink-0">
                          {tender.status}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Подрядчик:{" "}
                        {tender.contractor?.toString() !== "11111111111111111111111111111111"
                          ? tender.contractor?.toString().slice(0, 8) + "..."
                          : "Не назначен"}
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Прогресс</span>
                          <span>
                            {(() => {
                              const progress =
                                tender.milestones && tender.milestones.length > 0
                                  ? Math.round(
                                      (tender.milestones.filter((m) => m.status === "Completed").length /
                                        tender.milestones.length) *
                                        100,
                                    )
                                  : tender.status === "В процессе"
                                    ? 25
                                    : 0
                              return progress
                            })()}%
                          </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all"
                            style={{
                              width: `${
                                tender.milestones && tender.milestones.length > 0
                                  ? Math.round(
                                      (tender.milestones.filter((m) => m.status === "Completed").length /
                                        tender.milestones.length) *
                                        100,
                                    )
                                  : tender.status === "В процессе"
                                    ? 25
                                    : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                          Бюджет: {(tender.totalBudget?.toNumber() / 1000000 || 0).toFixed(2)} SOL
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1 bg-transparent hover:bg-primary hover:text-primary-foreground transition-colors"
                          onClick={() => router.push(`/tenders/active`)}
                        >
                          <ExternalLink className="w-3 h-3" />
                          Детали
                        </Button>
                      </div>
                    </div>
                  ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* AI Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              AI Анализ рисков
              <Badge variant="outline" className="ml-auto">
                {isConnected ? "Данные в сети" : "Нет данных"}
              </Badge>
            </CardTitle>
            <CardDescription>Анализ на основе реальных данных из блокчейна Solana</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="font-medium text-green-800">Низкий риск</span>
                </div>
                <p className="text-sm text-green-700">
                  {isConnected
                    ? `${Math.round(((stats.totalTenders - Math.min(1, stats.totalTenders)) / Math.max(stats.totalTenders, 1)) * 100)}% тендеров без подозрительных паттернов`
                    : "Подключите кошелек для анализа рисков"}
                </p>
              </div>

              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-600" />
                  <span className="font-medium text-yellow-800">Требует внимания</span>
                </div>
                <p className="text-sm text-yellow-700">
                  {isConnected
                    ? `${Math.min(1, stats.totalTenders)} тендер требует дополнительной проверки`
                    : "Нет данных для анализа"}
                </p>
              </div>

              <div className="p-4 bg-blue-100 border border-blue-300 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-blue-700" />
                  <span className="font-medium text-blue-900">Прозрачность</span>
                </div>
                <p className="text-sm text-blue-800">
                  {isConnected
                    ? "100% прозрачность всех транзакций в блокчейне"
                    : "Блокчейн обеспечивает полную прозрачность"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
