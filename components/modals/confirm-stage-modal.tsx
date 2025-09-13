"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { CheckCircle, AlertTriangle } from "lucide-react"

interface ConfirmStageModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (comment: string) => void
  tenderTitle: string
  currentStage: number
  totalStages: number
  isLoading?: boolean
}

export function ConfirmStageModal({
  isOpen,
  onClose,
  onConfirm,
  tenderTitle,
  currentStage,
  totalStages,
  isLoading = false,
}: ConfirmStageModalProps) {
  const [comment, setComment] = useState("")

  const handleConfirm = () => {
    onConfirm(comment)
    setComment("")
  }

  const handleClose = () => {
    setComment("")
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            Подтверждение этапа
          </DialogTitle>
          <DialogDescription>Подтвердите завершение этапа для тендера "{tenderTitle}"</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-primary" />
              <span className="font-medium text-sm">Информация об этапе</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Этап {currentStage} из {totalStages} будет отмечен как завершенный.
              {currentStage === totalStages && (
                <span className="block mt-1 font-medium text-green-600">
                  Это последний этап - тендер будет полностью завершен.
                </span>
              )}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="comment">Комментарий к завершению этапа</Label>
            <Textarea
              id="comment"
              placeholder="Опишите результаты выполненного этапа..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isLoading}>
            Отмена
          </Button>
          <Button onClick={handleConfirm} disabled={isLoading || !comment.trim()}>
            {isLoading ? "Подтверждение..." : "Подтвердить этап"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
