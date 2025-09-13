"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { FileText, DollarSign, FileCheck } from "lucide-react"
import { useSolanaTenders } from "@/hooks/use-solana-tenders"
import { PublicKey } from "@solana/web3.js"
import { toast } from "@/hooks/use-toast"

interface ApplicationFormProps {
  tenderId: string
  tenderTitle: string
  tenderBudget: string
  tenderKey?: string
  onSubmit?: (data: any) => void
  onSuccess?: () => void // Added onSuccess callback for refreshing data
}

export function ApplicationForm({
  tenderId,
  tenderTitle,
  tenderBudget,
  tenderKey,
  onSubmit,
  onSuccess,
}: ApplicationFormProps) {
  const [isModalOpen, setIsModalOpen] = useState(false) // Added modal open state management
  const [formData, setFormData] = useState({
    bidAmount: "",
    bidDuration: "",
    bidDocs: "",
    compliance: {
      requirements: false,
      smartContract: false,
      escrow: false,
      aiAnalysis: false,
    },
  })

  const { submitBid, isLoading } = useSolanaTenders()

  const updateFormData = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const updateCompliance = (field: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      compliance: { ...prev.compliance, [field]: checked },
    }))
  }

  const handleSubmit = async () => {
    try {
      console.log("[v0] Starting bid submission process...")

      if (!formData.bidAmount || !formData.bidDuration || !formData.bidDocs) {
        toast({
          title: "Ошибка валидации",
          description: "Заполните все обязательные поля: сумма, срок и описание заявки",
          variant: "destructive",
        })
        return
      }

      // Check compliance checkboxes
      const allCompliant = Object.values(formData.compliance).every(Boolean)
      if (!allCompliant) {
        toast({
          title: "Ошибка валидации",
          description: "Необходимо согласиться со всеми условиями",
          variant: "destructive",
        })
        return
      }

      if (!tenderKey) {
        toast({
          title: "Ошибка",
          description: "Не найден ключ тендера для подачи заявки",
          variant: "destructive",
        })
        return
      }

      console.log("[v0] Prepared bid data:", {
        bidAmount: Number.parseFloat(formData.bidAmount),
        bidDuration: Number.parseInt(formData.bidDuration),
        bidDocs: formData.bidDocs,
      })

      const tenderPublicKey = new PublicKey(tenderKey)
      console.log("[v0] Submitting to tender:", tenderPublicKey.toString())

      await submitBid(tenderPublicKey, {
        bidAmount: Number.parseFloat(formData.bidAmount),
        bidDuration: Number.parseInt(formData.bidDuration),
        bidDocs: formData.bidDocs,
      })

      // We need to get the updated tender data to check bid count
      setTimeout(() => {
        onSuccess?.() // This will refresh the tender data
      }, 1000)

      setFormData({
        bidAmount: "",
        bidDuration: "",
        bidDocs: "",
        compliance: {
          requirements: false,
          smartContract: false,
          escrow: false,
          aiAnalysis: false,
        },
      })

      // Call parent onSubmit if provided
      onSubmit?.(formData)

      setIsModalOpen(false)

      toast({
        title: "Заявка подана",
        description: "Ваша заявка успешно отправлена в блокчейн для AI-анализа",
      })
    } catch (error) {
      console.error("[v0] Bid submission failed:", error)
      toast({
        title: "Ошибка подачи заявки",
        description: `Не удалось подать заявку: ${error instanceof Error ? error.message : "Проверьте подключение кошелька"}`,
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <FileText className="w-4 h-4" />
          Подать заявку
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Подача заявки на тендер</DialogTitle>
          <DialogDescription>Заполните форму для участия в тендере: {tenderTitle}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Tender Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Информация о тендере</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">ID тендера:</span>
                <span className="font-medium">{tenderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Максимальный бюджет:</span>
                <span className="font-medium text-primary">{tenderBudget}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <DollarSign className="w-4 h-4" />
                Коммерческое предложение
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bid-amount">Предлагаемая цена (SOL) *</Label>
                  <Input
                    id="bid-amount"
                    type="number"
                    placeholder="Введите сумму"
                    value={formData.bidAmount}
                    onChange={(e) => updateFormData("bidAmount", e.target.value)}
                  />
                  {formData.bidAmount && (
                    <p className="text-xs text-muted-foreground">
                      Экономия:{" "}
                      {(
                        Number.parseFloat(tenderBudget.replace(/[^\d.]/g, "")) - Number.parseFloat(formData.bidAmount)
                      ).toFixed(0)}{" "}
                      SOL
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bid-duration">Срок выполнения (дней) *</Label>
                  <Input
                    id="bid-duration"
                    type="number"
                    placeholder="Введите количество дней"
                    value={formData.bidDuration}
                    onChange={(e) => updateFormData("bidDuration", e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="bid-docs">Описание заявки и документы *</Label>
                <Textarea
                  id="bid-docs"
                  placeholder="Подробное описание того, как вы планируете выполнить работы, ваш опыт, команда, портфолио..."
                  rows={6}
                  value={formData.bidDocs}
                  onChange={(e) => updateFormData("bidDocs", e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Эта информация будет проанализирована AI для оценки вашей заявки
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Compliance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileCheck className="w-4 h-4" />
                Соответствие требованиям
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                {[
                  { key: "requirements", label: "Подтверждаю соответствие всем требованиям тендера" },
                  { key: "smartContract", label: "Согласен с условиями смарт-контракта" },
                  { key: "escrow", label: "Понимаю, что средства будут заблокированы в эскроу" },
                  { key: "aiAnalysis", label: "Согласен на AI-анализ заявки" },
                ].map((item) => (
                  <div key={item.key} className="flex items-center space-x-2">
                    <Checkbox
                      id={item.key}
                      checked={formData.compliance[item.key as keyof typeof formData.compliance]}
                      onCheckedChange={(checked) => updateCompliance(item.key, checked as boolean)}
                    />
                    <Label htmlFor={item.key} className="text-sm">
                      {item.label}
                    </Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex gap-2 pt-4">
            <Button variant="outline" className="flex-1 bg-transparent">
              Сохранить черновик
            </Button>
            <Button className="flex-1" onClick={handleSubmit} disabled={isLoading}>
              {isLoading ? "Отправка..." : "Подать заявку"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
