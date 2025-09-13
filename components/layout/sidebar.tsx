"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  FileText,
  Plus,
  User,
  BarChart3,
  Clock,
  CheckCircle,
  AlertCircle,
  LogIn,
  UserPlus,
  LogOut,
  Wallet,
} from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { useSolana } from "@/hooks/use-solana"
import { WalletButton } from "@/components/solana/wallet-button"
import { useIsMobile } from "@/hooks/use-mobile"

const navigation = [
  {
    name: "Дашборд",
    href: "/",
    icon: BarChart3,
  },
  {
    name: "Открытые тендеры",
    href: "/tenders/open",
    icon: FileText,
  },
  {
    name: "Активные тендеры",
    href: "/tenders/active",
    icon: Clock,
  },
  {
    name: "Завершенные тендеры",
    href: "/tenders/completed",
    icon: CheckCircle,
  },
  {
    name: "Создать тендер",
    href: "/tenders/create",
    icon: Plus,
    requiresKYC: true,
  },
  {
    name: "Профиль",
    href: "/profile",
    icon: User,
  },
]

const authNavigation = [
  {
    name: "Войти",
    href: "/auth/login",
    icon: LogIn,
  },
  {
    name: "Регистрация",
    href: "/auth/register",
    icon: UserPlus,
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed] = useState(false)
  const { user, isAuthenticated, logout } = useAuth()
  const { isConnected, balance, tenders } = useSolana()
  const isMobile = useIsMobile()

  const shouldCollapse = isMobile || isCollapsed

  return (
    <div
      className={cn(
        "fixed left-0 top-0 flex flex-col h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300 z-40",
        shouldCollapse ? "w-16" : "w-80",
        isMobile && "w-full max-w-80",
      )}
    >
      {/* Header */}
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 flex-shrink-0">
            <img src="/token-tender-logo.png" alt="Token Tender Logo" className="w-8 h-8 rounded-lg" />
          </div>
          {!shouldCollapse && (
            <div className="min-w-0">
              <h2 className="font-semibold text-sidebar-foreground truncate">Token Tender</h2>
              <p className="text-sm text-muted-foreground truncate">Прозрачные госзакупки</p>
            </div>
          )}
        </div>
      </div>

      {/* Solana wallet connection section */}
      {!shouldCollapse && (
        <div className="p-4 border-b border-sidebar-border">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-primary flex-shrink-0" />
              <span className="text-sm font-medium text-sidebar-foreground">Solana Кошелек</span>
            </div>

            <WalletButton />
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-hidden min-h-0 flex flex-col">
        <div className="flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 hover:scrollbar-thumb-gray-400 space-y-2">
          <div className="space-y-2 pb-4 flex-shrink-0">
            {isAuthenticated
              ? navigation.map((item) => {
                  const isActive = pathname === item.href
                  const isDisabled = item.requiresKYC && user && !user.hasKYC

                  return (
                    <div key={item.name} className="relative">
                      <Link href={isDisabled ? "#" : item.href}>
                        <Button
                          variant={isActive ? "default" : "ghost"}
                          disabled={isDisabled}
                          style={
                            isActive
                              ? {
                                  backgroundColor: "hsl(var(--primary))",
                                  color: "hsl(var(--primary-foreground))",
                                }
                              : undefined
                          }
                          className={cn(
                            "w-full justify-start gap-3 h-12 transition-all duration-200", // Добавили transition-all duration-200 для плавной анимации
                            isActive && "bg-primary text-primary-foreground hover:bg-primary/90",
                            !isActive &&
                              !isDisabled &&
                              "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:scale-[1.02] hover:shadow-sm", // Добавили hover:scale-[1.02] hover:shadow-sm для анимации при наведении
                            isDisabled && "opacity-50 cursor-not-allowed text-muted-foreground hover:bg-transparent",
                          )}
                        >
                          <item.icon className="w-5 h-5 flex-shrink-0" />
                          {!shouldCollapse && (
                            <>
                              <span className="flex-1 text-left truncate">{item.name}</span>
                              {isDisabled && (
                                <Badge variant="destructive" className="ml-auto text-xs flex-shrink-0">
                                  KYC
                                </Badge>
                              )}
                            </>
                          )}
                        </Button>
                      </Link>
                    </div>
                  )
                })
              : authNavigation.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link key={item.name} href={item.href}>
                      <Button
                        variant={isActive ? "default" : "ghost"}
                        style={
                          isActive
                            ? {
                                backgroundColor: "hsl(var(--primary))",
                                color: "hsl(var(--primary-foreground))",
                              }
                            : undefined
                        }
                        className={cn(
                          "w-full justify-start gap-3 h-12 transition-all duration-200", // Добавили transition-all duration-200 для плавной анимации
                          isActive && "bg-primary text-primary-foreground hover:bg-primary/90",
                          !isActive &&
                            "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:scale-[1.02] hover:shadow-sm", // Добавили hover:scale-[1.02] hover:shadow-sm для анимации при наведении
                        )}
                      >
                        <item.icon className="w-5 h-5 flex-shrink-0" />
                        {!shouldCollapse && <span className="flex-1 text-left truncate">{item.name}</span>}
                      </Button>
                    </Link>
                  )
                })}
          </div>

          {/* Мои тендеры */}
          {!shouldCollapse && isAuthenticated && tenders.length > 0 && (
            <div className="border-t border-sidebar-border pt-4 flex-1 min-h-0 flex flex-col">
              <div className="flex items-center gap-2 mb-3 px-2 flex-shrink-0">
                <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                <span className="text-sm font-medium text-sidebar-foreground">Мои тендеры</span>
              </div>
              <div className="flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 hover:scrollbar-thumb-gray-400 space-y-1">
                {tenders.map((tender) => (
                  <div
                    key={tender.id}
                    className="p-3 rounded-lg bg-card border border-border hover:bg-accent/50 transition-all duration-200 hover:scale-[1.02] hover:shadow-sm cursor-pointer" // Добавили transition-all duration-200 hover:scale-[1.02] hover:shadow-sm для анимации карточек тендеров
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-card-foreground truncate">{tender.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">{tender.budget} SOL</p>
                      </div>
                      <Badge
                        variant={tender.status === "InProgress" ? "default" : "secondary"}
                        className="text-xs flex-shrink-0"
                      >
                        {tender.status === "InProgress"
                          ? "Активен"
                          : tender.status === "Completed"
                            ? "Завершен"
                            : "Открыт"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* User Profile */}
      {isAuthenticated && !shouldCollapse && (
        <div className="p-4 border-t border-sidebar-border flex-shrink-0">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-sidebar-foreground truncate">{user?.email}</div>
              <div className="flex items-center gap-1">
                {user?.hasKYC ? (
                  <CheckCircle className="w-3 h-3 text-green-500 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-3 h-3 text-yellow-500 flex-shrink-0" />
                )}
                <span className="text-xs text-muted-foreground truncate">
                  {user?.hasKYC ? "Верифицирован" : "KYC требуется"}
                </span>
              </div>
            </div>
          </div>
          <Button variant="outline" size="sm" className="w-full gap-2 bg-transparent" onClick={logout}>
            <LogOut className="w-3 h-3 flex-shrink-0" />
            Выйти
          </Button>
        </div>
      )}
    </div>
  )
}
