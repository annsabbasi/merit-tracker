"use client"

import { Suspense, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuthStore } from "@/lib/stores/auth-store"
import { useVerifyProjectInvite, useAcceptProjectInvite } from "@/lib/hooks/use-project-invites"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import {
  UserPlus,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  ArrowLeft,
  Mail,
  Building2,
  FolderKanban,
} from "lucide-react"

function AcceptInviteContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token") || ""
  const { user } = useAuthStore()

  const [accepted, setAccepted] = useState(false)

  const {
    data: invite,
    isLoading: verifying,
    error: verifyError,
  } = useVerifyProjectInvite(token)

  const acceptMutation = useAcceptProjectInvite()

  const handleAccept = async () => {
    if (!token) return

    try {
      const result = await acceptMutation.mutateAsync({ token })
      setAccepted(true)
      setTimeout(() => {
        router.push(`/dashboard/projects/${result.projectId}`)
      }, 1500)
    } catch {
      // Error is handled by the mutation's onError callback
    }
  }

  // No token provided
  if (!token) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">Invalid Invitation Link</h3>
              <p className="text-sm text-muted-foreground mt-1">
                No invitation token was provided. Please check your invitation link and try again.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => router.push("/dashboard/projects")}
              className="mt-2"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go to Projects
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Loading state
  if (verifying) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Skeleton className="h-12 w-12 rounded-full mx-auto" />
            <Skeleton className="h-6 w-48 mx-auto mt-4" />
            <Skeleton className="h-4 w-64 mx-auto mt-2" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-16 w-full rounded-lg" />
            <Skeleton className="h-16 w-full rounded-lg" />
            <Skeleton className="h-16 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg mt-4" />
          </CardContent>
        </Card>
      </div>
    )
  }

  // Error state
  if (verifyError || !invite) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">
                Invalid or Expired Invitation
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                This invitation link is invalid or has expired. Please contact the project
                administrator to request a new invitation.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => router.push("/dashboard/projects")}
              className="mt-2"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go to Projects
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Success state (just accepted)
  if (accepted) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center">
              <CheckCircle2 className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">
                Invitation Accepted!
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                You have successfully joined <span className="font-medium text-foreground">{invite.projectName}</span>.
                Redirecting you to the project...
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Redirecting...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Invite details + accept
  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
            <UserPlus className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-xl">Project Invitation</CardTitle>
          <CardDescription>
            You&apos;ve been invited to join a project
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Invite Details */}
          <div className="rounded-lg border border-border bg-muted/30 divide-y divide-border">
            {/* Project Name */}
            <div className="flex items-center gap-3 p-3">
              <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <FolderKanban className="h-4 w-4 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Project</p>
                <p className="text-sm font-medium text-foreground truncate">
                  {invite.projectName}
                </p>
              </div>
            </div>

            {/* Company */}
            <div className="flex items-center gap-3 p-3">
              <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Building2 className="h-4 w-4 text-blue-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Company</p>
                <p className="text-sm font-medium text-foreground truncate">
                  {invite.companyName}
                </p>
              </div>
            </div>

            {/* Invited By */}
            <div className="flex items-center gap-3 p-3">
              <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-orange-500/10 flex items-center justify-center">
                <Mail className="h-4 w-4 text-orange-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Invited By</p>
                <p className="text-sm font-medium text-foreground truncate">
                  {invite.invitedBy}
                </p>
              </div>
            </div>

            {/* Role */}
            <div className="flex items-center gap-3 p-3">
              <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-green-500/10 flex items-center justify-center">
                <UserPlus className="h-4 w-4 text-green-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Your Role</p>
                <p className="text-sm font-medium text-foreground capitalize">
                  {invite.role.replace(/_/g, " ").toLowerCase()}
                </p>
              </div>
            </div>
          </div>

          {/* Email notice */}
          {user && invite.email && user.email !== invite.email && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="text-sm">
                This invitation was sent to <span className="font-medium">{invite.email}</span>,
                but you are logged in as <span className="font-medium">{user.email}</span>.
              </AlertDescription>
            </Alert>
          )}

          {/* Accept error */}
          {acceptMutation.isError && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="text-sm">
                Failed to accept the invitation. Please try again.
              </AlertDescription>
            </Alert>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-2 pt-2">
            <Button
              onClick={handleAccept}
              disabled={acceptMutation.isPending}
              className="w-full"
              size="lg"
            >
              {acceptMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4 mr-2" />
              )}
              {acceptMutation.isPending ? "Accepting..." : "Accept Invitation"}
            </Button>
            <Button
              variant="ghost"
              onClick={() => router.push("/dashboard/projects")}
              disabled={acceptMutation.isPending}
              className="w-full"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Projects
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function AcceptInvitePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[80vh] flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <Skeleton className="h-12 w-12 rounded-full mx-auto" />
              <Skeleton className="h-6 w-48 mx-auto mt-4" />
              <Skeleton className="h-4 w-64 mx-auto mt-2" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-16 w-full rounded-lg" />
              <Skeleton className="h-16 w-full rounded-lg" />
              <Skeleton className="h-16 w-full rounded-lg" />
              <Skeleton className="h-10 w-full rounded-lg mt-4" />
            </CardContent>
          </Card>
        </div>
      }
    >
      <AcceptInviteContent />
    </Suspense>
  )
}
