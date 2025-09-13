"use client"

import { useEffect } from "react"
import { MainLayout } from "@/components/layout/main-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Search,
  Filter,
  ExternalLink,
  Calendar,
  DollarSign,
  Users,
  Clock,
  Building,
  FileText,
  AlertCircle,
} from "lucide-react"
import { useSolana } from "@/hooks/use-solana"
import { ApplicationForm } from "@/components/forms/application-form"

export default function OpenTenders() {
  const { tenders, loading, refreshTenders, isConnected } = useSolana()

  useEffect(() => {
    if (isConnected) {
      refreshTenders()
    }
  }, [isConnected, refreshTenders])

  const openTenders = tenders.filter((tender) => tender.status === "Активный")

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Открытые тендеры</h1>
            <p className="text-muted-foreground">Тендеры, ожидающие заявок от подрядчиков</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2 bg-transparent">
              <Filter className="w-4 h-4" />
              Фильтры
            </Button>
            <Button className="gap-2">
              <FileText className="w-4 h-4" />
              Подать заявку
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Поиск по названию или описанию..." className="pl-10" />
          </div>
          <Select>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Категория" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все категории</SelectItem>
              <SelectItem value="construction">Строительство</SelectItem>
              <SelectItem value="it">IT</SelectItem>
              <SelectItem value="medicine">Медицина</SelectItem>
              <SelectItem value="infrastructure">Инфраструктура</SelectItem>
            </SelectContent>
          </Select>
          <Select>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Бюджет" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Любой бюджет</SelectItem>
              <SelectItem value="small">До 500 единиц</SelectItem>
              <SelectItem value="medium">500-2000 единиц</SelectItem>
              <SelectItem value="large">Свыше 2000 единиц</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Всего открытых</span>
              </div>
              <div className="text-2xl font-bold mt-1">{openTenders.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Общий бюджет</span>
              </div>
              <div className="text-2xl font-bold mt-1">
                {openTenders.reduce((sum, tender) => sum + (tender.totalBudget?.toNumber() || 0), 0)} единиц
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Всего заявок</span>
              </div>
              <div className="text-2xl font-bold mt-1">
                {openTenders.reduce((sum, tender) => sum + (tender.bids?.length || 0), 0)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Подключен к блокчейну</span>
              </div>
              <div className="text-2xl font-bold mt-1 text-green-600">{isConnected ? "Да" : "Нет"}</div>
            </CardContent>
          </Card>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center h-32">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Загрузка тендеров из блокчейна...</p>
            </div>
          </div>
        )}

        {/* No Connection State */}
        {!isConnected && !loading && (
          <Card>
            <CardContent className="p-8 text-center">
              <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Подключите кошелек</h3>
              <p className="text-muted-foreground mb-4">
                Для просмотра тендеров из блокчейна необходимо подключить Solana кошелек
              </p>
              <Button>Подключить кошелек</Button>
            </CardContent>
          </Card>
        )}

        {/* No Tenders State */}
        {isConnected && !loading && openTenders.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Нет открытых тендеров</h3>
              <p className="text-muted-foreground">
                В данный момент в блокчейне нет активных тендеров, ожидающих заявок
              </p>
            </CardContent>
          </Card>
        )}

        {/* Tenders List - Real Data from Blockchain */}
        {isConnected && !loading && openTenders.length > 0 && (
          <div className="space-y-4">
            {openTenders.map((tender) => (
              <Card key={tender.tenderId} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">{tender.title}</CardTitle>
                        <Badge variant="outline">{tender.category}</Badge>
                        <Badge variant="default">Активный</Badge>
                      </div>
                      <CardDescription className="text-sm">{tender.description}</CardDescription>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="text-2xl font-bold text-primary">
                        {tender.totalBudget?.toNumber() || 0} единиц
                      </div>
                      <div className="text-sm text-muted-foreground">ID: {tender.tenderId}</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Info Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Building className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Заказчик:</span>
                      <span className="font-medium">{tender.admin?.toString().slice(0, 8)}...</span>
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

                  {/* Milestones */}
                  <div>
                    <h4 className="font-medium text-sm mb-2">Этапы:</h4>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="text-xs">
                        Этапов: {tender.milestones?.length || 0}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        Статус: {tender.status}
                      </Badge>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-border">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Из блокчейна Solana</span>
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
                      <ApplicationForm
                        tenderId={tender.tenderId}
                        tenderTitle={tender.title}
                        tenderBudget={`${tender.totalBudget?.toNumber() || 0} единиц`}
                        tenderKey={tender.publicKey?.toString()}
                        onSuccess={refreshTenders}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  )
}
