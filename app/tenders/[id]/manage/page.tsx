"use client"

import { Label } from "@/components/ui/label"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { MainLayout } from "@/components/layout/main-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Users,
  DollarSign,
  Clock,
  Award,
  FileText,
  CheckCircle,
  AlertTriangle,
  ExternalLink,
  Calendar,
  Building,
} from "lucide-react"
import { useSolanaTenders } from "@/hooks/use-solana-tenders"
import { useSolana } from "@/hooks/use-solana"
import { PublicKey } from "@solana/web3.js"
import { toast } from "@/hooks/use-toast"
import type { TenderDisplay, Bidder } from "@/lib/solana/types"

export default function ManageTenderPage() {
  const params = useParams()
  const tenderId = params.id as string
  const { getTender, assignContractor, isLoading } = useSolanaTenders()
  const { isConnected } = useSolana()
  const [tender, setTender] = useState<TenderDisplay | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedBid, setSelectedBid] = useState<Bidder | null>(null)

  useEffect(() => {
    const loadTender = async () => {
      if (!isConnected || !tenderId) return

      try {
        setLoading(true)
        const tenderKey = new PublicKey(tenderId)
        const tenderData = await getTender(tenderKey)
        setTender(tenderData)
      } catch (error) {
        console.error("Failed to load tender:", error)
        toast({
          title: "Ошибка загрузки",
          description: "Не удалось загрузить данные тендера",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    loadTender()
  }, [isConnected, tenderId, getTender])

  const handleSelectWinner = async (bid: Bidder) => {
    if (!tender) return

    try {
      await assignContractor(tender.publicKey, bid.bidder)

      // Reload tender data
      const updatedTender = await getTender(tender.publicKey)
      setTender(updatedTender)

      toast({
        title: "Победитель выбран",
        description: `Подрядчик ${bid.bidder.toString().slice(0, 8)}... назначен для выполнения тендера`,
      })
    } catch (error) {
      console.error("Failed to assign contractor:", error)
      toast({
        title: "Ошибка назначения",
        description: "Не удалось назначить подрядчика",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Загрузка данных тендера...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (!tender) {
    return (
      <MainLayout>
        <Card>
          <CardContent className="p-8 text-center">
            <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Тендер не найден</h3>
            <p className="text-muted-foreground">Не удалось найти тендер с указанным ID</p>
          </CardContent>
        </Card>
      </MainLayout>
    )
  }

  const isContractorAssigned = tender.contractor?.toString() !== "11111111111111111111111111111111"
  const sortedBids = [...(tender.bids || [])].sort((a, b) => a.amount.toNumber() - b.amount.toNumber())

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Управление тендером</h1>
            <p className="text-muted-foreground">Просмотр заявок и выбор победителя</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2 bg-transparent">
              <ExternalLink className="w-4 h-4" />
              Solana Explorer
            </Button>
          </div>
        </div>

        {/* Tender Info */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-xl">{tender.title}</CardTitle>
                  <Badge variant="outline">{tender.category}</Badge>
                  <Badge variant={isContractorAssigned ? "default" : "secondary"}>
                    {isContractorAssigned ? "Подрядчик назначен" : "Ожидает выбора"}
                  </Badge>
                </div>
                <CardDescription>{tender.description}</CardDescription>
              </div>
              <div className="text-right space-y-1">
                <div className="text-3xl font-bold text-primary">
                  {(tender.totalBudget?.toNumber() / 1000000 || 0).toFixed(0)} SOL
                </div>
                <div className="text-sm text-muted-foreground">Бюджет тендера</div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">ID:</span>
                <span className="font-medium">{tender.tenderId}</span>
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
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Статус:</span>
                <span className="font-medium">{tender.status}</span>
              </div>
            </div>

            {isContractorAssigned && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="font-medium text-green-800">Подрядчик назначен</span>
                </div>
                <p className="text-sm text-green-700">Адрес: {tender.contractor?.toString()}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Всего заявок</span>
              </div>
              <div className="text-2xl font-bold mt-1">{tender.bids?.length || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Мин. предложение</span>
              </div>
              <div className="text-2xl font-bold mt-1">
                {sortedBids.length > 0 ? `${(sortedBids[0].amount.toNumber() / 1000000).toFixed(1)} SOL` : "—"}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Мин. срок</span>
              </div>
              <div className="text-2xl font-bold mt-1">
                {sortedBids.length > 0 ? `${Math.min(...sortedBids.map((b) => b.duration.toNumber()))} дн.` : "—"}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Экономия</span>
              </div>
              <div className="text-2xl font-bold mt-1 text-green-600">
                {sortedBids.length > 0
                  ? `${((tender.totalBudget?.toNumber() / 1000000 || 0) - sortedBids[0].amount.toNumber() / 1000000).toFixed(1)} SOL`
                  : "—"}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bids List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Заявки участников ({tender.bids?.length || 0})
            </CardTitle>
            <CardDescription>Все поданные заявки отсортированы по цене (от меньшей к большей)</CardDescription>
          </CardHeader>
          <CardContent>
            {!tender.bids || tender.bids.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Нет заявок</h3>
                <p className="text-muted-foreground">На этот тендер пока не подано ни одной заявки</p>
              </div>
            ) : (
              <div className="space-y-4">
                {sortedBids.map((bid, index) => (
                  <Card key={index} className="border-l-4 border-l-primary/20">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <Avatar>
                            <AvatarFallback>{bid.bidder.toString().slice(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">Участник {bid.bidder.toString().slice(0, 8)}...</div>
                            <div className="text-sm text-muted-foreground">{bid.bidder.toString()}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <div className="text-lg font-bold text-primary">
                              {(bid.amount.toNumber() / 1000000).toFixed(2)} SOL
                            </div>
                            <div className="text-sm text-muted-foreground">Срок: {bid.duration.toNumber()} дней</div>
                          </div>

                          <div className="flex gap-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="gap-1 bg-transparent"
                                  onClick={() => setSelectedBid(bid)}
                                >
                                  <FileText className="w-3 h-3" />
                                  Детали
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>Детали заявки</DialogTitle>
                                  <DialogDescription>Подробная информация о заявке участника</DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <Label className="text-sm font-medium">Участник</Label>
                                      <p className="text-sm text-muted-foreground break-all">{bid.bidder.toString()}</p>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium">Предложенная цена</Label>
                                      <p className="text-lg font-bold text-primary">
                                        {(bid.amount.toNumber() / 1000000).toFixed(2)} SOL
                                      </p>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium">Срок выполнения</Label>
                                      <p className="text-sm">{bid.duration.toNumber()} дней</p>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium">Экономия</Label>
                                      <p className="text-sm text-green-600">
                                        {(
                                          (tender.totalBudget?.toNumber() / 1000000 || 0) -
                                          bid.amount.toNumber() / 1000000
                                        ).toFixed(2)}{" "}
                                        SOL
                                      </p>
                                    </div>
                                  </div>
                                  <div>
                                    <Label className="text-sm font-medium">Описание и документы</Label>
                                    <div className="mt-2 p-3 bg-muted rounded-lg">
                                      <p className="text-sm whitespace-pre-wrap">
                                        {bid.docs || "Описание не предоставлено"}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>

                            {!isContractorAssigned && (
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button size="sm" className="gap-1">
                                    <Award className="w-3 h-3" />
                                    Выбрать
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Выбрать победителя?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Вы уверены, что хотите выбрать этого участника в качестве подрядчика? Это действие
                                      нельзя будет отменить.
                                      <br />
                                      <br />
                                      <strong>Участник:</strong> {bid.bidder.toString().slice(0, 16)}...
                                      <br />
                                      <strong>Цена:</strong> {(bid.amount.toNumber() / 1000000).toFixed(2)} SOL
                                      <br />
                                      <strong>Срок:</strong> {bid.duration.toNumber()} дней
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Отмена</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleSelectWinner(bid)} disabled={isLoading}>
                                      {isLoading ? "Назначение..." : "Назначить подрядчиком"}
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
