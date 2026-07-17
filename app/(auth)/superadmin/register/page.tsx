"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useSuperadminRegister } from "@/lib/hooks"
import { getErrorMessage } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Loader2, AlertCircle, Sparkles, Mail, KeyRound } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AuthShell, IconInput, PasswordInput } from "@/components/auth/auth-shell"

export default function SuperadminRegisterPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    secretKey: "",
  })
  const [error, setError] = useState("")
  const [registerMutation] = useState(useSuperadminRegister())

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters")
      return
    }

    if (!formData.secretKey.trim()) {
      setError("Registration secret key is required")
      return
    }

    // The secret key is typed by the person registering — never embed it in
    // the frontend bundle (NEXT_PUBLIC_ vars are visible to every visitor)
    registerMutation.mutate({
      email: formData.email,
      password: formData.password,
      firstName: formData.firstName,
      lastName: formData.lastName,
      secretKey: formData.secretKey,
    } as any) // Cast to any or correct type if available
  }

  const updateForm = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <AuthShell variant="superadmin">
      <div className="space-y-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-primary">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-medium">Superadmin onboarding</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Create a superadmin</h2>
          <p className="text-sm text-muted-foreground">Set up your platform owner account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {(error || registerMutation.isError) && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {error || getErrorMessage(registerMutation.error)}
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="superadmin-first-name">First name</Label>
              <Input
                id="superadmin-first-name"
                className="h-11"
                placeholder="Jane"
                value={formData.firstName}
                onChange={(e) => updateForm("firstName", e.target.value)}
                disabled={registerMutation.isPending}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="superadmin-last-name">Last name</Label>
              <Input
                id="superadmin-last-name"
                className="h-11"
                placeholder="Doe"
                value={formData.lastName}
                onChange={(e) => updateForm("lastName", e.target.value)}
                disabled={registerMutation.isPending}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="superadmin-email">Email</Label>
            <IconInput
              icon={Mail}
              id="superadmin-email"
              type="email"
              placeholder="superadmin@example.com"
              value={formData.email}
              onChange={(e) => updateForm("email", e.target.value)}
              disabled={registerMutation.isPending}
              required
              autoComplete="email"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="superadmin-password">Password</Label>
              <PasswordInput
                id="superadmin-password"
                placeholder="Min. 6 characters"
                value={formData.password}
                onChange={(e) => updateForm("password", e.target.value)}
                disabled={registerMutation.isPending}
                required
                autoComplete="new-password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="superadmin-confirm">Confirm</Label>
              <PasswordInput
                id="superadmin-confirm"
                placeholder="Repeat password"
                value={formData.confirmPassword}
                onChange={(e) => updateForm("confirmPassword", e.target.value)}
                disabled={registerMutation.isPending}
                required
                autoComplete="new-password"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="superadmin-secret">Registration secret key</Label>
            <PasswordInput
              icon={KeyRound}
              id="superadmin-secret"
              placeholder="Provided by the platform owner"
              value={formData.secretKey}
              onChange={(e) => updateForm("secretKey", e.target.value)}
              disabled={registerMutation.isPending}
              required
            />
            <p className="text-xs text-muted-foreground">
              Set as SUPERADMIN_SECRET_KEY on the server. Registration is disabled without it.
            </p>
          </div>

          <Button
            type="submit"
            size="lg"
            className="mt-2 w-full cursor-pointer"
            disabled={registerMutation.isPending}
          >
            {registerMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create superadmin
          </Button>
        </form>

        <div className="text-center text-sm">
          <span className="text-muted-foreground">Already have access? </span>
          <Link href="/superadmin/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </AuthShell>
  )
}
