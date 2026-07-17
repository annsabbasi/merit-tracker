"use client"

import type React from "react"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { ThemeToggle } from "@/components/theme-toggle"
import { usePlatformSettings } from "@/lib/hooks/use-platform-settings"
import { cn } from "@/lib/utils"
import {
  ShieldCheck,
  Timer,
  Trophy,
  Users,
  BarChart3,
  Building2,
  CreditCard,
  Eye,
  EyeOff,
  type LucideIcon,
} from "lucide-react"

/* ============================================================
   Shared split-screen shell for all auth pages.
   Left: branding panel (desktop only). Right: the form.
============================================================ */

interface AuthShellProps {
  variant?: "default" | "superadmin"
  children: React.ReactNode
}

const defaultFeatures: Array<{ icon: LucideIcon; title: string; text: string }> = [
  { icon: Timer, title: "Time tracking", text: "Automatic tracking with screenshot proof of work" },
  { icon: Trophy, title: "Merit points", text: "Reward performance with points and leaderboards" },
  { icon: Users, title: "Team management", text: "Projects, departments, tasks and QC reviews in one place" },
]

const superadminFeatures: Array<{ icon: LucideIcon; title: string; text: string }> = [
  { icon: Building2, title: "Company oversight", text: "Manage every company, user and plan on the platform" },
  { icon: CreditCard, title: "Billing control", text: "Subscriptions, transactions and Stripe configuration" },
  { icon: BarChart3, title: "Platform analytics", text: "Revenue, growth and usage across all companies" },
]

export function AuthShell({ variant = "default", children }: AuthShellProps) {
  const { data: settings } = usePlatformSettings()
  const platformName = settings?.platformName || "Merit Tracker"
  const features = variant === "superadmin" ? superadminFeatures : defaultFeatures

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Left — branding panel. Follows the theme: light in light mode,
          dark in dark mode. Static styling only — no animations, no blur. */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden border-r border-border bg-muted/60 p-10 text-foreground dark:bg-card">

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            {variant === "superadmin" ? (
              <ShieldCheck className="h-5 w-5" />
            ) : (
              <span className="text-base font-bold">{platformName.charAt(0)}</span>
            )}
          </div>
          <span className="text-lg font-semibold tracking-tight">{platformName}</span>
        </div>

        <div className="max-w-md space-y-8">
          <div className="space-y-3">
            <h1 className="text-3xl font-bold leading-tight text-balance">
              {variant === "superadmin"
                ? "Platform control center"
                : "Track work. Reward merit. Grow your team."}
            </h1>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {variant === "superadmin"
                ? "The administration panel for managing companies, subscriptions and platform settings."
                : "The all-in-one workspace for time tracking, task management and performance rewards."}
            </p>
          </div>

          <ul className="space-y-4">
            {features.map((feature) => (
              <li key={feature.title} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background">
                  <feature.icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{feature.title}</p>
                  <p className="text-xs text-muted-foreground">{feature.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} {platformName}. All rights reserved.
        </p>
      </div>

      {/* Right — form panel */}
      <div className="flex flex-col">
        <header className="flex items-center justify-between p-4 lg:justify-end">
          {/* Mobile-only logo */}
          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              {variant === "superadmin" ? (
                <ShieldCheck className="h-4 w-4 text-primary-foreground" />
              ) : (
                <span className="text-sm font-bold text-primary-foreground">
                  {platformName.charAt(0)}
                </span>
              )}
            </div>
            <span className="font-semibold text-foreground">{platformName}</span>
          </div>
          <ThemeToggle />
        </header>

        <main className="flex flex-1 items-start justify-center overflow-y-auto px-4 pb-10 pt-4 sm:items-center sm:pt-0">
          <div className="w-full max-w-md">{children}</div>
        </main>
      </div>
    </div>
  )
}

/* ============================================================
   Input with a leading icon
============================================================ */

interface IconInputProps extends React.ComponentProps<"input"> {
  icon: LucideIcon
}

export function IconInput({ icon: Icon, className, ...props }: IconInputProps) {
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input className={cn("h-11 pl-10", className)} {...props} />
    </div>
  )
}

/* ============================================================
   Password input with show/hide toggle
============================================================ */

interface PasswordInputProps extends React.ComponentProps<"input"> {
  icon?: LucideIcon
}

export function PasswordInput({ icon: Icon, className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      {Icon && (
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      )}
      <Input
        type={visible ? "text" : "password"}
        className={cn("h-11 pr-10", Icon && "pl-10", className)}
        {...props}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label={visible ? "Hide password" : "Show password"}
        onClick={() => setVisible((v) => !v)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  )
}
