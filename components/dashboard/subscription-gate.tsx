"use client"

import type React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { AlertTriangle, CreditCard, Clock } from "lucide-react"
import { useAuthStore } from "@/lib/stores"
import { useSubscriptionStatus } from "@/lib/hooks/use-auth"

/**
 * Wraps dashboard content.
 * - Shows a slim countdown banner to company admins while the trial is ending.
 * - Replaces the page with a lock screen when the subscription is no longer
 *   valid (expired trial / expired or cancelled plan), except on the
 *   subscription page itself so the admin can still upgrade.
 */
export function SubscriptionGate({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const { user } = useAuthStore()
    const { data: subscription } = useSubscriptionStatus()

    const isCompanyAdmin = user?.role === "COMPANY"
    const isSubscriptionPage = pathname.startsWith("/dashboard/subscription")

    // Expired lock screen (allow the subscription page so payment is possible)
    if (subscription && !subscription.isValid && !isSubscriptionPage) {
        return (
            <div className="flex flex-1 items-center justify-center p-8">
                <div className="max-w-md text-center space-y-4">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
                        <AlertTriangle className="h-7 w-7 text-destructive" />
                    </div>
                    <h2 className="text-2xl font-bold">
                        {subscription.status === "TRIAL" ? "Trial Expired" : "Subscription Inactive"}
                    </h2>
                    <p className="text-muted-foreground">
                        {isCompanyAdmin
                            ? "Your company's access is paused. Renew your subscription to restore access for your whole team."
                            : "Your company's subscription has expired. Please contact your administrator to restore access."}
                    </p>
                    {isCompanyAdmin && (
                        <Button asChild size="lg">
                            <Link href="/dashboard/subscription">
                                <CreditCard className="mr-2 h-4 w-4" />
                                View Plans &amp; Renew
                            </Link>
                        </Button>
                    )}
                </div>
            </div>
        )
    }

    // Trial countdown banner for the admin (last 5 days)
    const showTrialBanner =
        isCompanyAdmin &&
        subscription?.status === "TRIAL" &&
        subscription.isValid &&
        subscription.daysRemaining <= 5 &&
        !isSubscriptionPage

    return (
        <div className="flex flex-col flex-1 min-h-0">
            {showTrialBanner && (
                <div className="flex items-center justify-between gap-3 bg-amber-500/15 border-b border-amber-500/30 px-4 py-2 text-sm">
                    <span className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                        <Clock className="h-4 w-4 shrink-0" />
                        Your free trial ends in {subscription.daysRemaining} day{subscription.daysRemaining === 1 ? "" : "s"}.
                    </span>
                    <Button asChild size="sm" variant="outline" className="shrink-0">
                        <Link href="/dashboard/subscription">Upgrade Now</Link>
                    </Button>
                </div>
            )}
            <div className="flex-1 min-h-0 overflow-auto">{children}</div>
        </div>
    )
}
