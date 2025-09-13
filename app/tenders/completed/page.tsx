// app/tenders/completed/page.tsx
"use client";

import { useSolana } from "@/hooks/use-solana";
import { MainLayout } from "@/components/layout/main-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Search,
  ExternalLink,
  Calendar,
  DollarSign,
  Users,
  CheckCircle,
  Building,
  Star,
  Award,
  FileText,
  MessageSquare,
} from "lucide-react";
import { getCompletedTenders } from "@/lib/localStorage-tenders";

// Force dynamic rendering to skip SSG
export const dynamic = "force-dynamic";

export default function CompletedTenders() {
  // Debug the import
  console.log("useSolana:", useSolana);

  const { tenders } = useSolana();
  const blockchainCompleted = tenders.filter((tender) => tender.status === "Closed");

  const localStorageCompleted = getCompletedTenders();

  // Combine both sources, prioritizing localStorage for newer completions
  const allCompleted = [
    ...localStorageCompleted.map((tender) => ({
      ...tender,
      publicKey: null,
      admin: null,
      contractor: null,
      totalBudget: { toNumber: () => tender.totalBudget },
      totalDeposited: null,
      totalPaid: null,
      milestones: [],
      bids: tender.bids,
      status: "Закрыт",
      organizer: null,
      selectedContractor: tender.selectedContractor,
      createdAt: new Date(tender.completedAt),
      deadline: new Date(),
      aiReview: tender.aiReview,
    })),
    ...blockchainCompleted.filter((bt) => !localStorageCompleted.some((lt) => lt.tenderId === bt.tenderId)),
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Завершенные тендеры</h1>
            <p className="text-muted-foreground">Архив выполненных государственных закупок</p>
          </div>
          <Button variant="outline" className="gap-2 bg-transparent">
            <FileText className="w-4 h-4" />
            Экспорт отчета
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Поиск завершенных тендеров..." className="pl-10" />
          </div>
          <Select>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Период" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все время</SelectItem>
              <SelectItem value="month">Последний месяц</SelectItem>
              <SelectItem value="quarter">Последний квартал</SelectItem>
              <SelectItem value="year">Последний год</SelectItem>
            </SelectContent>
          </Select>
          <Select>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Категория" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все категории</SelectItem>
              <SelectItem value="construction">Строительство</SelectItem>
              <SelectItem value="it">IT</SelectItem>
              <SelectItem value="supplies">Поставки</SelectItem>
              <SelectItem value="infrastructure">Инфраструктура</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium">Завершено</span>
              </div>
              <div className="text-2xl font-bold mt-1">{allCompleted.length}</div>
              <div className="text-xs text-muted-foreground">За все время</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Общий бюджет</span>
              </div>
              <div className="text-2xl font-bold mt-1 text-green-600">
                {allCompleted
                  .reduce((sum, tender) => sum + (tender.totalBudget?.toNumber() / 1000000 || 0), 0)
                  .toFixed(0)}{" "}
                SOL
              </div>
              <div className="text-xs text-muted-foreground">Завершенных тендеров</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500" />
                <span className="text-sm font-medium">Средняя оценка</span>
              </div>
              <div className="text-2xl font-bold mt-1">4.8</div>
              <div className="text-xs text-muted-foreground">Из 5.0</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">AI Score</span>
              </div>
              <div className="text-2xl font-bold mt-1">95%</div>
              <div className="text-xs text-muted-foreground">Качество выполнения</div>
            </CardContent>
          </Card>
        </div>

        {/* Completed Tenders List */}
        <div className="space-y-4">
          {allCompleted.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <CheckCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">Нет завершенных тендеров</h3>
                <p className="text-muted-foreground">
                  Завершенные тендеры будут отображаться здесь после их выполнения.
                </p>
              </CardContent>
            </Card>
          ) : (
            allCompleted.map((tender) => (
              <Card key={tender.tenderId} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">{tender.title}</CardTitle>
                        <Badge variant="outline">{tender.category}</Badge>
                        <Badge variant="default" className="bg-green-500 text-white">
                          Завершен
                        </Badge>
                      </div>
                      <CardDescription>Завершен • Заявок: {tender.bids?.length || 0}</CardDescription>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="text-2xl font-bold text-primary">
                        {(tender.totalBudget?.toNumber() / 1000000 || 0).toFixed(0)} SOL
                      </div>
                      <div className="text-sm text-muted-foreground">Бюджет</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Contractor and Performance */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Building className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Подрядчик:</span>
                      <span className="font-medium font-mono text-xs">
                        {(tender as any).contractorPublicKey
                          ? `${(tender as any).contractorPublicKey.slice(0, 8)}...${(tender as any).contractorPublicKey.slice(-4)}`
                          : tender.contractor?.toString()
                            ? `${tender.contractor.toString().slice(0, 8)}...${tender.contractor.toString().slice(-4)}`
                            : "Неизвестен"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Заказчик:</span>
                      <span className="font-medium font-mono text-xs">
                        {(tender as any).clientPublicKey
                          ? `${(tender as any).clientPublicKey.slice(0, 8)}...${(tender as any).clientPublicKey.slice(-4)}`
                          : tender.admin?.toString()
                            ? `${tender.admin.toString().slice(0, 8)}...${tender.admin.toString().slice(-4)}`
                            : "Неизвестен"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">ID:</span>
                      <span className="font-medium">{tender.tenderId}</span>
                    </div>
                  </div>

                  {tender.aiReview && (
                    <div className="bg-muted/50 p-4 rounded-lg border space-y-3">
                      <div className="flex items-center gap-2 mb-2">
                        <MessageSquare className="w-3 h-3 text-primary" />
                        <span className="font-medium text-sm">ИИ-анализ выполнения проекта</span>
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground italic">"{tender.aiReview}"</p>

                      {/* Contractor selection reason */}
                      <div className="border-t pt-2 mt-2">
                        <div className="flex items-center gap-2 mb-1">
                          <Award className="w-3 h-3 text-primary" />
                          <span className="font-medium text-xs">Обоснование выбора подрядчика:</span>
                        </div>
                        <p className="text-xs text-muted-foreground italic">
                          {(tender as any).contractorReason || "Выбран по результатам комплексной оценки заявок."}
                        </p>
                      </div>
                    </div>
                  )}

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
                      <FileText className="w-3 h-3" />
                      Полный отчет
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </MainLayout>
  );
}