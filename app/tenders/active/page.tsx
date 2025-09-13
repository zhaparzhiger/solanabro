"use client"

import { useEffect, useState } from "react"
import { MainLayout } from "@/components/layout/main-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { ConfirmStageModal } from "@/components/modals/confirm-stage-modal"
import {
  Search,
  ExternalLink,
  Calendar,
  DollarSign,
  Users,
  Clock,
  Building,
  CheckCircle,
  Upload,
  AlertTriangle,
  TrendingUp,
} from "lucide-react"
import { useSolana } from "@/hooks/use-solana"
import { useSolanaTenders } from "@/hooks/use-solana-tenders"

export default function ActiveTenders() {
  const { tenders, loading, refreshTenders, isConnected } = useSolana()
  const { confirmStage, isOwner, isLoading: isConfirming } = useSolanaTenders()
  const [selectedTender, setSelectedTender] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    if (isConnected) {
      refreshTenders()
    }
  }, [isConnected, refreshTenders])

  const activeTenders = tenders.filter(
    (tender) =>
      tender.status === "В процессе" || (tender.bids && tender.bids.length > 0 && tender.status === "Активный"),
  )

  const handleConfirmStage = (tender: any) => {
    if (!isOwner(tender.admin?.toString())) {
      console.log("[v0] User is not owner of tender:", tender.tenderId)
      return
    }
    setSelectedTender(tender)
    setIsModalOpen(true)
  }

  const handleStageConfirmation = async (comment: string) => {
    if (!selectedTender) return

    try {
      console.log("[v0] Stage confirmed for tender:", selectedTender.tenderId, "Comment:", comment)
      await confirmStage(selectedTender.publicKey, comment)
      await refreshTenders()
      setIsModalOpen(false)
      setSelectedTender(null)
    } catch (error) {
      console.error("[v0] Ошибка при подтверждении этапа:", error)
    }
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Активные тендеры</h1>
            <p className="text-muted-foreground">Тендеры в процессе выполнения</p>
          </div>
          <Button className="gap-2">
            <Upload className="w-4 h-4" />
            Загрузить отчет
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Поиск активных тендеров..." className="pl-10" />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">В процессе</span>
              </div>
              <div className="text-2xl font-bold mt-1">{activeTenders.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">В эскроу</span>
              </div>
              <div className="text-2xl font-bold mt-1">
                {activeTenders.reduce((sum, tender) => sum + (tender.totalBudget?.toNumber() || 0), 0)} единиц
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Всего заявок</span>
              </div>
              <div className="text-2xl font-bold mt-1">
                {activeTenders.reduce((sum, tender) => sum + (tender.bids?.length || 0), 0)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-orange-500" />
                <span className="text-sm font-medium">Блокчейн</span>
              </div>
              <div className="text-2xl font-bold mt-1 text-green-600">{isConnected ? "✓" : "✗"}</div>
            </CardContent>
          </Card>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center h-32">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Загрузка активных тендеров из блокчейна...</p>
            </div>
          </div>
        )}

        {/* No Tenders State */}
        {isConnected && !loading && activeTenders.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Нет активных тендеров</h3>
              <p className="text-muted-foreground">В данный момент в блокчейне нет тендеров в процессе выполнения</p>
            </CardContent>
          </Card>
        )}

        {/* Active Tenders List - Real Data from Blockchain */}
        {isConnected && !loading && activeTenders.length > 0 && (
          <div className="space-y-6">
            {activeTenders.map((tender) => (
              <Card key={tender.tenderId} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">{tender.title}</CardTitle>
                        <Badge variant="outline">{tender.category}</Badge>
                        <Badge variant="default">{tender.status}</Badge>
                        {isOwner(tender.admin?.toString()) && (
                          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                            Мой тендер
                          </Badge>
                        )}
                      </div>
                      <CardDescription>ID: {tender.tenderId}</CardDescription>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="text-2xl font-bold text-primary">
                        {tender.totalBudget?.toNumber() || 0} единиц
                      </div>
                      <div className="text-sm text-muted-foreground">Заблокировано в эскроу</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Contractor Info */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Building className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Подрядчик:</span>
                      <span className="font-medium">
                        {tender.contractor?.toString() !== "11111111111111111111111111111111"
                          ? tender.contractor?.toString().slice(0, 8) + "..."
                          : "Не назначен"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Создан:</span>
                      <span className="font-medium">{tender.createdAt?.toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Заявок:</span>
                      <span className="font-medium">{tender.bids?.length || 0}</span>
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium">Общий прогресс</h4>
                      <span className="text-sm font-medium">
                        {tender.milestones && tender.milestones.length > 0
                          ? Math.round(
                              (tender.milestones.filter((m) => m.status === "Completed").length /
                                tender.milestones.length) *
                                100,
                            )
                          : tender.status === "В процессе"
                            ? 25
                            : 0}
                        %
                      </span>
                    </div>
                    <Progress
                      value={
                        tender.milestones && tender.milestones.length > 0
                          ? Math.round(
                              (tender.milestones.filter((m) => m.status === "Completed").length /
                                tender.milestones.length) *
                                100,
                            )
                          : tender.status === "В процессе"
                            ? 25
                            : 0
                      }
                      className="h-2"
                    />
                  </div>

                  {/* Milestones */}
                  <div className="space-y-3">
                    <h4 className="font-medium">Этапы выполнения</h4>
                    <div className="space-y-2">
                      {tender.milestones && tender.milestones.length > 0 ? (
                        tender.milestones.map((milestone, index) => (
                          <div key={index} className="flex items-center gap-3 text-sm">
                            <div
                              className={`w-4 h-4 rounded-full flex items-center justify-center ${
                                milestone.status === "Completed" ? "bg-green-500" : "bg-muted"
                              }`}
                            >
                              {milestone.status === "Completed" && <CheckCircle className="w-3 h-3 text-white" />}
                            </div>
                            <span
                              className={`font-medium ${
                                milestone.status === "Completed" ? "text-green-600" : "text-muted-foreground"
                              }`}
                            >
                              Этап {index + 1}: {milestone.description || `Этап выполнения ${index + 1}`}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="text-sm text-muted-foreground">Этапы не определены</div>
                      )}
                    </div>
                  </div>

                  {/* AI Analysis */}
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-4 h-4 text-primary" />
                      <span className="font-medium text-sm">Блокчейн статус</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Тендер записан в блокчейн Solana. Статус: {tender.status}. Заявок получено:{" "}
                      {tender.bids?.length || 0}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-border">
                    <div className="text-sm text-muted-foreground">
                      Создан: {tender.createdAt?.toLocaleDateString()}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="gap-1 bg-transparent" asChild>
                        <a
                          href={`https://explorer.solana.com/address/${tender.publicKey?.toString()}?cluster=devnet`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Solana Explorer
                        </a>
                      </Button>
                      <Button variant="outline" size="sm" className="gap-1 bg-transparent">
                        <Upload className="w-3 h-3" />
                        Загрузить отчет
                      </Button>
                      {isOwner(tender.admin?.toString()) ? (
                        <Button size="sm" className="gap-1" onClick={() => handleConfirmStage(tender)}>
                          <CheckCircle className="w-3 h-3" />
                          Подтвердить этап
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" disabled className="gap-1 bg-transparent">
                          <CheckCircle className="w-3 h-3" />
                          Только для владельца
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Confirm Stage Modal */}
      <ConfirmStageModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleStageConfirmation}
        tenderTitle={selectedTender?.title || ""}
        currentStage={1}
        totalStages={3}
        isLoading={isConfirming}
      />
    </MainLayout>
  )
}
