"use client"

import { Suspense, useMemo, useState } from "react";
import { Search, MoreHorizontal, Calendar, CreditCard, RefreshCw, XCircle } from "lucide-react";
import { AdminLayout } from "@/components/superadmin/admin-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { cn, formatDate } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatsCard } from "@/components/superadmin/stats-card";
import {
  useSuperadminSubscriptionsData,
  useCancelSubscription,
  useUpdateSubscription
} from "@/lib/hooks/use-superadmin-subscriptions";
import { useSearchParams, useRouter } from "next/navigation";

interface Subscription {
  id: string;
  companyId: string;
  planId: string;
  status: "trial" | "active" | "expired" | "cancelled";
  period: "monthly" | "annual";
  renewsOn: string;
  seatsUsed: number;
  seatsAllowed: number;
  companyName?: string;
  planName?: string;
}

interface Plan {
  id: string;
  name: string;
  pricePerMonth: number;
  pricePerYear: number;
}

function getStatusBadge(status: string) {
  const styles: Record<string, string> = {
    active: "bg-success/10 text-success",
    trialing: "bg-info/10 text-info",
    past_due: "bg-warning/10 text-warning",
    cancelled: "bg-destructive/10 text-destructive",
  };
  return styles[status] || "bg-muted text-muted-foreground";
}

export default function Subscriptions() {
  return (
    <Suspense fallback={null}>
      <SubscriptionsContent />
    </Suspense>
  );
}

function SubscriptionsContent() {
  const [searchQuery, setSearchQuery] = useState("");
  const { data } = useSuperadminSubscriptionsData();
  const subscriptions = data?.subscriptions ?? [];
  const plans = data?.plans ?? [];
  const [planFilter, setPlanFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [billingFilter, setBillingFilter] = useState("all");

  const searchParams = useSearchParams();
  const router = useRouter();
  const companyIdFilter = searchParams.get("companyId");

  const cancelMutation = useCancelSubscription();
  const updateMutation = useUpdateSubscription();

  const [selectedSubscription, setSelectedSubscription] = useState<any>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isChangePlanOpen, setIsChangePlanOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [newPlanId, setNewPlanId] = useState<string>("");

  const formattedSubscriptions = useMemo(() => {
    return subscriptions.map((subscription) => {
      const plan = plans.find((item) => item.id === subscription.planId || item.name === subscription.planName);
      const amount = subscription.period === "annual" ? plan?.pricePerYear : plan?.pricePerMonth;
      return {
        ...subscription,
        company: subscription.companyName ?? "Unknown",
        plan: subscription.planName ?? plan?.name ?? "Plan",
        billingCycle: subscription.period === "annual" ? "yearly" : "monthly",
        amount: amount ?? 0,
        nextBilling: formatDate(subscription.renewsOn),
        uiStatus:
          subscription.status === "trial"
            ? "trialing"
            : subscription.status === "expired"
              ? "past_due"
              : subscription.status,
      };
    });
  }, [plans, subscriptions]);

  const filteredSubscriptions = useMemo(() => {
    return formattedSubscriptions.filter((sub) => {
      const matchesSearch =
        sub.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sub.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (companyIdFilter && sub.companyId === companyIdFilter);

      const matchesCompanyId = !companyIdFilter || sub.companyId === companyIdFilter;
      const matchesPlan = planFilter === "all" || sub.plan.toLowerCase() === planFilter.toLowerCase();
      const matchesStatus = statusFilter === "all" || sub.uiStatus === statusFilter;
      const matchesBilling = billingFilter === "all" || sub.billingCycle === billingFilter;

      return matchesSearch && matchesPlan && matchesStatus && matchesBilling && matchesCompanyId;
    });
  }, [billingFilter, companyIdFilter, formattedSubscriptions, planFilter, searchQuery, statusFilter]);

  const handleChangePlan = async () => {
    if (!selectedSubscription || !newPlanId) return;

    try {
      await updateMutation.mutateAsync({
        id: selectedSubscription.id,
        planId: newPlanId,
      });
      setIsChangePlanOpen(false);
      setSelectedSubscription(null);
    } catch (error) {
      // toast is handled in hook
    }
  };

  const activeSubscriptions = formattedSubscriptions.filter((sub) => sub.uiStatus === "active");
  const monthlyRecurringRevenue = activeSubscriptions.reduce((total, sub) => {
    if (sub.billingCycle === "monthly") {
      return total + sub.amount;
    }
    return total + sub.amount / 12;
  }, 0);
  const trialSubscriptions = formattedSubscriptions.filter((sub) => sub.uiStatus === "trialing").length;

  return (
    <Suspense fallback={<div>Loading subscriptions...</div>}>
      <SubscriptionsContent />
    </Suspense>
  );
}
