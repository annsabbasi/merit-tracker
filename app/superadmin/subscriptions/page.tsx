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
import { SuperadminPlan, useSuperadminPlansData } from "@/lib/hooks/use-superadmin-plans";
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

type Plan = SuperadminPlan;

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
  const { data: subscriptionsData } = useSuperadminSubscriptionsData();
  const { data: plansData } = useSuperadminPlansData();
  const subscriptions = subscriptionsData?.subscriptions ?? [];
  const plans = plansData ?? [];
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
      const amount = subscription.period === "annual" ? plan?.yearlyPrice : plan?.monthlyPrice;
      return {
        ...subscription,
        company: subscription.companyName ?? "Unknown",
        plan: subscription.planName ?? plan?.name ?? "Plan",
        planId: plan?.id ?? subscription.planId,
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
        id: selectedSubscription.companyId,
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
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Subscriptions</h1>
          <p className="text-muted-foreground mt-1">
            Monitor and manage all active subscriptions and billing.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Active Subscriptions"
            value={activeSubscriptions.length.toLocaleString()}
            icon={<RefreshCw className="w-6 h-6" />}
            change="Live subscriptions"
            changeType="positive"
          />
          <StatsCard
            title="MRR"
            value={`$${Math.round(monthlyRecurringRevenue).toLocaleString()}`}
            icon={<CreditCard className="w-6 h-6" />}
            change="Estimated monthly run-rate"
            changeType="positive"
          />
          <StatsCard
            title="Trial Accounts"
            value={trialSubscriptions.toLocaleString()}
            icon={<Calendar className="w-6 h-6" />}
            change="Currently in trial"
            changeType="neutral"
          />
          <StatsCard
            title="Churn Rate"
            value="2.4%"
            icon={<XCircle className="w-6 h-6" />}
            change="-0.5% vs last month"
            changeType="positive"
          />
        </div>

        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by company or subscription ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={planFilter} onValueChange={setPlanFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="All Plans" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Plans</SelectItem>
                  {plans.map((plan) => (
                    <SelectItem key={plan.id} value={plan.name}>
                      {plan.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="trialing">Trialing</SelectItem>
                  <SelectItem value="past_due">Past Due</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
              <Select value={billingFilter} onValueChange={setBillingFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Billing Cycle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Cycles</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>All Subscriptions</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subscription ID</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Billing</TableHead>
                  <TableHead>Next Billing</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubscriptions.map((sub) => (
                  <TableRow key={sub.id}>
                    <TableCell className="font-mono text-sm">{sub.id}</TableCell>
                    <TableCell className="font-medium">{sub.company}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{sub.plan}</Badge>
                    </TableCell>
                    <TableCell>${sub.amount}</TableCell>
                    <TableCell className="capitalize">{sub.billingCycle}</TableCell>
                    <TableCell className="text-muted-foreground">{sub.nextBilling}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={getStatusBadge(sub.uiStatus)}>
                        {sub.uiStatus.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => {
                            setSelectedSubscription(sub);
                            setIsViewOpen(true);
                          }}>View Details</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            setSelectedSubscription(sub);
                            setNewPlanId(sub.planId);
                            setIsChangePlanOpen(true);
                          }}>Change Plan</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => router.push(`/superadmin/transactions?search=${encodeURIComponent(sub.company)}`)}>
                            View Invoices
                          </DropdownMenuItem>
                          {sub.uiStatus !== "cancelled" && (
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => {
                                setSelectedSubscription(sub);
                                setIsCancelOpen(true);
                              }}
                            >
                              Cancel Subscription
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* View Details Dialog */}
        <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Subscription Details</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4 text-sm">
              <div className="flex justify-between py-2 border-b">
                <span className="font-medium">Subscription ID</span>
                <span className="font-mono">{selectedSubscription?.id}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="font-medium">Company</span>
                <span>{selectedSubscription?.company}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="font-medium">Plan</span>
                <span>{selectedSubscription?.plan}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="font-medium">Billing Cycle</span>
                <span className="capitalize">{selectedSubscription?.billingCycle}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="font-medium">Amount</span>
                <span>${selectedSubscription?.amount}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="font-medium">Seats</span>
                <span>{selectedSubscription?.seatsUsed} / {selectedSubscription?.seatsAllowed}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="font-medium">Status</span>
                <Badge variant="secondary" className={getStatusBadge(selectedSubscription?.uiStatus ?? "")}>
                  {selectedSubscription?.uiStatus?.replace("_", " ")}
                </Badge>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="font-medium">Next Billing</span>
                <span>{selectedSubscription?.nextBilling}</span>
              </div>
              <div className="flex justify-end mt-6">
                <Button variant="outline" onClick={() => setIsViewOpen(false)}>
                  Close
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Change Plan Dialog */}
        <Dialog open={isChangePlanOpen} onOpenChange={setIsChangePlanOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Change Subscription Plan</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Current Plan</Label>
                <div className="p-3 bg-muted rounded-md font-medium">
                  {selectedSubscription?.plan} (${selectedSubscription?.amount}/{selectedSubscription?.billingCycle})
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="plan-select">New Plan</Label>
                <Select value={newPlanId} onValueChange={setNewPlanId}>
                  <SelectTrigger id="plan-select">
                    <SelectValue placeholder="Select a new plan" />
                  </SelectTrigger>
                  <SelectContent>
                    {plans.map((plan) => (
                      <SelectItem key={plan.id} value={plan.id}>
                        {plan.name} - ${selectedSubscription?.billingCycle === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <Button variant="outline" onClick={() => setIsChangePlanOpen(false)}>
                  Cancel
                </Button>
                <Button
                  className="gradient-primary text-primary-foreground"
                  onClick={handleChangePlan}
                  disabled={updateMutation.isPending}
                >
                  Confirm Change
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Cancel Subscription Alert Dialog */}
        <AlertDialog open={isCancelOpen} onOpenChange={setIsCancelOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will cancel the subscription for <strong>{selectedSubscription?.company}</strong>.
                They will lose access to premium features once the current period ends.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Go Back</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => {
                  if (selectedSubscription) {
                    cancelMutation.mutate(selectedSubscription.companyId);
                  }
                }}
              >
                Confirm Cancellation
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AdminLayout>
  );
}
