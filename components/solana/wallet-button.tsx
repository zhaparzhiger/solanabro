"use client"

import { WalletMultiButton } from "@solana/wallet-adapter-react-ui"
import { useSolana } from "@/hooks/use-solana"
import { Coins } from "lucide-react"
import { useIsMobile } from "@/hooks/use-mobile"

export function WalletButton() {
  const { isConnected, balance } = useSolana()
  const isMobile = useIsMobile()

  if (!isConnected) {
    return (
      <div className="flex items-center gap-2">
        <WalletMultiButton className="!bg-primary !text-primary-foreground hover:!bg-primary/90 !rounded-md !px-3 !py-2 !text-sm !font-medium !transition-colors !min-w-0 !max-w-full" />
      </div>
    )
  }

  if (isMobile) {
    return (
      <div className="flex flex-col gap-2 w-full">
        <div className="flex items-center gap-2 px-3 py-2 bg-muted rounded-md">
          <Coins className="w-4 h-4 text-primary flex-shrink-0" />
          <span className="text-sm font-medium truncate">{(balance?.sol || 0).toFixed(4)} SOL</span>
        </div>

        <WalletMultiButton className="!bg-transparent !text-foreground hover:!bg-muted !border !border-border !rounded-md !px-3 !py-2 !text-sm !font-medium !w-full !min-w-0" />
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex items-center gap-2 px-3 py-2 bg-muted rounded-md min-w-0">
        <Coins className="w-4 h-4 text-primary flex-shrink-0" />
        <span className="text-sm font-medium">{(balance?.sol || 0).toFixed(4)} SOL</span>
      </div>

      <WalletMultiButton className="!bg-transparent !text-foreground hover:!bg-muted !border !border-border !rounded-md !px-3 !py-2 !text-sm !font-medium !min-w-0" />
    </div>
  )
}
