// src/app/auth/register/page.tsx
"use client"

import type React from "react"
import { useState, useEffect, Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useRegisterCompany, useRegisterUser } from "@/lib/hooks"
import { getErrorMessage } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Loader2,
  Building2,
  User,
  AlertCircle,
  Sparkles,
  FolderKanban,
  Mail,
  Lock,
  Phone,
  KeyRound,
} from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { usePlatformSettings } from "@/lib/hooks/use-platform-settings"
import { useVerifyProjectInvite } from "@/lib/hooks/use-project-invites"
import { AuthShell, IconInput, PasswordInput } from "@/components/auth/auth-shell"

export default function RegisterPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    }>
      <RegisterPageContent />
    </Suspense>
  )
}

function RegisterPageContent() {
  const searchParams = useSearchParams()
  const inviteToken = searchParams.get('inviteToken') || ''
  const companyCodeParam = searchParams.get('companyCode') || ''
  const { data: inviteData } = useVerifyProjectInvite(inviteToken)

  const { data: settings } = usePlatformSettings()
  const [error, setError] = useState("")
  const [registerType, setRegisterType] = useState<"company" | "user">(
    companyCodeParam || inviteToken ? "user" : "company"
  )
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    companyName: "",
    companyCode: companyCodeParam,
    phone: "",
  })

  const registerCompanyMutation = useRegisterCompany()
  const registerUserMutation = useRegisterUser()

  const isLoading = registerCompanyMutation.isPending || registerUserMutation.isPending

  useEffect(() => {
    if (inviteData) {
      setRegisterType('user')
      setFormData(prev => ({
        ...prev,
        email: inviteData.email,
        companyCode: inviteData.companyCode,
      }))
    }
  }, [inviteData])
  const mutationError = registerCompanyMutation.error || registerUserMutation.error

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setError("")

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters")
      return
    }

    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setError("First name and last name are required")
      return
    }

    if (registerType === "company") {
      if (!formData.companyName.trim()) {
        setError("Company name is required")
        return
      }

      // Register company with admin
      registerCompanyMutation.mutate({
        companyName: formData.companyName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phone: formData.phone.trim() || undefined,
      })
    } else {
      if (!formData.companyCode.trim()) {
        setError("Company code is required")
        return
      }

      // Register user to existing company
      registerUserMutation.mutate({
        email: formData.email.trim(),
        password: formData.password,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        companyCode: formData.companyCode.trim(),
        phone: formData.phone.trim() || undefined,
        inviteToken: inviteToken || undefined,
      })
    }
  }

  const updateForm = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (error) setError("")
  }

  return (
    <AuthShell>
      <div className="space-y-6">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Create an account</h2>
          <p className="text-sm text-muted-foreground">Get started with your free trial</p>
        </div>

        <Tabs value={registerType} onValueChange={(v) => setRegisterType(v as "company" | "user")}>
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
            {(error || mutationError) && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {error || getErrorMessage(mutationError)}
                </AlertDescription>
              </Alert>
            )}

            <TabsContent value="company" className="mt-0 space-y-4">
              <div className="flex items-center gap-2 rounded-lg border border-chart-2/20 bg-chart-2/10 p-3 text-sm">
                <Sparkles className="h-4 w-4 shrink-0 text-chart-2" />
                <span className="font-medium text-chart-2">
                  {settings?.trialDays || 3} days free trial included — no card required
                </span>
              </div>

              <div className="space-y-2">
                <Label htmlFor="company-name-input">Company Name</Label>
                <IconInput
                  icon={Building2}
                  id="company-name-input"
                  placeholder="Acme Inc."
                  value={formData.companyName}
                  onChange={(e) => updateForm("companyName", e.target.value)}
                  disabled={isLoading}
                  required
                  autoComplete="organization"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="admin-first-name">First Name</Label>
                  <Input
                    id="admin-first-name"
                    className="h-11"
                    placeholder="John"
                    value={formData.firstName}
                    onChange={(e) => updateForm("firstName", e.target.value)}
                    disabled={isLoading}
                    required
                    autoComplete="given-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-last-name">Last Name</Label>
                  <Input
                    id="admin-last-name"
                    className="h-11"
                    placeholder="Doe"
                    value={formData.lastName}
                    onChange={(e) => updateForm("lastName", e.target.value)}
                    disabled={isLoading}
                    required
                    autoComplete="family-name"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="company-email-reg">Email</Label>
                <IconInput
                  icon={Mail}
                  id="company-email-reg"
                  type="email"
                  placeholder="admin@company.com"
                  value={formData.email}
                  onChange={(e) => updateForm("email", e.target.value)}
                  disabled={isLoading}
                  required
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company-phone">
                  Phone <span className="text-muted-foreground font-normal">(optional)</span>
                </Label>
                <IconInput
                  icon={Phone}
                  id="company-phone"
                  type="tel"
                  placeholder="+1 234 567 8900"
                  value={formData.phone}
                  onChange={(e) => updateForm("phone", e.target.value)}
                  disabled={isLoading}
                  autoComplete="tel"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="company-password">Password</Label>
                  <PasswordInput
                    id="company-password"
                    placeholder="Min. 6 characters"
                    value={formData.password}
                    onChange={(e) => updateForm("password", e.target.value)}
                    disabled={isLoading}
                    required
                    autoComplete="new-password"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company-confirm">Confirm</Label>
                  <PasswordInput
                    id="company-confirm"
                    placeholder="Repeat password"
                    value={formData.confirmPassword}
                    onChange={(e) => updateForm("confirmPassword", e.target.value)}
                    disabled={isLoading}
                    required
                    autoComplete="new-password"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="user" className="mt-0 space-y-4">
              {inviteData && (
                <div className="flex items-start gap-2 rounded-lg border border-primary/20 bg-primary/10 p-3 text-sm">
                  <FolderKanban className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <div>
                    <span className="font-medium text-primary">
                      You&apos;ve been invited to join &ldquo;{inviteData.projectName}&rdquo; at {inviteData.companyName}
                    </span>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Complete your registration below to accept the invitation.
                    </p>
                  </div>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="user-company-code-reg">Company Code</Label>
                <IconInput
                  icon={KeyRound}
                  id="user-company-code-reg"
                  placeholder="e.g. AB12CD34"
                  value={formData.companyCode}
                  onChange={(e) => updateForm("companyCode", e.target.value)}
                  disabled={isLoading || !!inviteData || !!companyCodeParam}
                  readOnly={!!inviteData || !!companyCodeParam}
                  required={registerType === "user"}
                  autoComplete="off"
                />
                <p className="text-xs text-muted-foreground">
                  {inviteData ? 'Auto-filled from invitation' : companyCodeParam ? 'Auto-filled from invite link' : 'Get this code from your company administrator'}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="user-first-name">First Name</Label>
                  <Input
                    id="user-first-name"
                    className="h-11"
                    placeholder="John"
                    value={formData.firstName}
                    onChange={(e) => updateForm("firstName", e.target.value)}
                    disabled={isLoading}
                    required
                    autoComplete="given-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="user-last-name">Last Name</Label>
                  <Input
                    id="user-last-name"
                    className="h-11"
                    placeholder="Doe"
                    value={formData.lastName}
                    onChange={(e) => updateForm("lastName", e.target.value)}
                    disabled={isLoading}
                    required
                    autoComplete="family-name"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="user-email-reg">Email</Label>
                <IconInput
                  icon={Mail}
                  id="user-email-reg"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => updateForm("email", e.target.value)}
                  disabled={isLoading || !!inviteData}
                  readOnly={!!inviteData}
                  required
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="user-phone">
                  Phone <span className="text-muted-foreground font-normal">(optional)</span>
                </Label>
                <IconInput
                  icon={Phone}
                  id="user-phone"
                  type="tel"
                  placeholder="+1 234 567 8900"
                  value={formData.phone}
                  onChange={(e) => updateForm("phone", e.target.value)}
                  disabled={isLoading}
                  autoComplete="tel"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="user-password">Password</Label>
                  <PasswordInput
                    id="user-password"
                    placeholder="Min. 6 characters"
                    value={formData.password}
                    onChange={(e) => updateForm("password", e.target.value)}
                    disabled={isLoading}
                    required
                    autoComplete="new-password"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="user-confirm">Confirm</Label>
                  <PasswordInput
                    id="user-confirm"
                    placeholder="Repeat password"
                    value={formData.confirmPassword}
                    onChange={(e) => updateForm("confirmPassword", e.target.value)}
                    disabled={isLoading}
                    required
                    autoComplete="new-password"
                  />
                </div>
              </div>
            </TabsContent>

            <Button
              type="submit"
              size="lg"
              className="mt-6 w-full cursor-pointer"
              disabled={isLoading}
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Account
            </Button>
          </form>
        </Tabs>

        <div className="text-center text-sm">
          <span className="text-muted-foreground">Already have an account? </span>
          <Link href="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </AuthShell>
  )
}
