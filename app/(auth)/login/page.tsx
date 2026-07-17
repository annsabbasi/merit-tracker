// src/app/auth/login/page.tsx
"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useLogin } from "@/lib/hooks"
import { getErrorMessage } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, Building2, User, AlertCircle, Mail, Lock } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AuthShell, IconInput, PasswordInput } from "@/components/auth/auth-shell"

export default function LoginPage() {
  const [loginType, setLoginType] = useState<"company" | "user">("company")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(false)

  const loginMutation = useLogin()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    e.stopPropagation() // Prevent any default behavior

    // Validate fields
    if (!email || !password) {
      return
    }

    // Note: companyCode is NOT needed for login, only for registration
    // The backend identifies the user's company from their email
    loginMutation.mutate({
      email: email.trim(),
      password,
      rememberMe,
    })
  }

  return (
    <AuthShell>
      <div className="space-y-6">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Welcome back</h2>
          <p className="text-sm text-muted-foreground">Sign in to your account to continue</p>
        </div>

        <Tabs value={loginType} onValueChange={(v) => setLoginType(v as "company" | "user")}>
          <TabsList className="grid w-full grid-cols-2 h-11 p-1 bg-muted">
            <TabsTrigger
              value="company"
              className="flex items-center gap-2 cursor-pointer data-[state=active]:bg-card data-[state=active]:shadow-sm"
            >
              <Building2 className="h-4 w-4" />
              Company
            </TabsTrigger>
            <TabsTrigger
              value="user"
              className="flex items-center gap-2 cursor-pointer data-[state=active]:bg-card data-[state=active]:shadow-sm"
            >
              <User className="h-4 w-4" />
              Team Member
            </TabsTrigger>
          </TabsList>

          <form onSubmit={handleSubmit} noValidate className="mt-6">
            {loginMutation.isError && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {getErrorMessage(loginMutation.error)}
                </AlertDescription>
              </Alert>
            )}

            <TabsContent value="company" className="mt-0 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="company-email">Email</Label>
                <IconInput
                  icon={Mail}
                  id="company-email"
                  type="email"
                  placeholder="company@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loginMutation.isPending}
                  required
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company-password">Password</Label>
                <PasswordInput
                  icon={Lock}
                  id="company-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loginMutation.isPending}
                  required
                  autoComplete="current-password"
                />
              </div>
            </TabsContent>

            <TabsContent value="user" className="mt-0 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="user-email">Email</Label>
                <IconInput
                  icon={Mail}
                  id="user-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loginMutation.isPending}
                  required
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="user-password">Password</Label>
                <PasswordInput
                  icon={Lock}
                  id="user-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loginMutation.isPending}
                  required
                  autoComplete="current-password"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Use the email and password provided by your company administrator
              </p>
            </TabsContent>

            <div className="mt-4 flex items-center space-x-2">
              <Checkbox
                id="remember-me"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                disabled={loginMutation.isPending}
              />
              <Label htmlFor="remember-me" className="cursor-pointer text-sm font-normal">
                Remember me
              </Label>
            </div>

            <Button
              type="submit"
              size="lg"
              className="mt-6 w-full cursor-pointer"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Sign In
            </Button>
          </form>
        </Tabs>

        <div className="text-center text-sm">
          <span className="text-muted-foreground">Don&apos;t have an account? </span>
          <Link href="/register" className="font-medium text-primary hover:underline">
            Sign up
          </Link>
        </div>
      </div>
    </AuthShell>
  )
}
