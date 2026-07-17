"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useSuperadminLogin } from "@/lib/hooks"
import { getErrorMessage } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, ShieldCheck, AlertCircle, Mail, Lock } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AuthShell, IconInput, PasswordInput } from "@/components/auth/auth-shell"

export default function SuperadminLoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(false)

  const loginMutation = useSuperadminLogin()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    loginMutation.mutate({
      email,
      password,
      rememberMe,
    })
  }

  return (
    <AuthShell variant="superadmin">
      <div className="space-y-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-primary">
            <ShieldCheck className="h-4 w-4" />
            <span className="text-sm font-medium">Superadmin Access</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Welcome back</h2>
          <p className="text-sm text-muted-foreground">Sign in to manage your platform</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {loginMutation.isError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {getErrorMessage(loginMutation.error)}
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="superadmin-email">Email</Label>
            <IconInput
              icon={Mail}
              id="superadmin-email"
              type="email"
              placeholder="superadmin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loginMutation.isPending}
              required
              autoComplete="email"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="superadmin-password">Password</Label>
            <PasswordInput
              icon={Lock}
              id="superadmin-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loginMutation.isPending}
              required
              autoComplete="current-password"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="remember-me"
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(checked as boolean)}
              disabled={loginMutation.isPending}
            />
            <Label htmlFor="remember-me" className="cursor-pointer text-sm font-normal">
              Remember me on this device
            </Label>
          </div>

          <Button
            type="submit"
            size="lg"
            className="mt-2 w-full cursor-pointer"
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Sign In
          </Button>
        </form>

        <div className="text-center text-sm">
          <span className="text-muted-foreground">Need an account? </span>
          <Link href="/superadmin/register" className="font-medium text-primary hover:underline">
            Create one
          </Link>
        </div>
      </div>
    </AuthShell>
  )
}
