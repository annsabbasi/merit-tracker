import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, getErrorMessage } from '@/lib/api/request';
import { toast } from 'sonner';

export interface Plan {
    id: string;
    name: string;
    description?: string | null;
    monthlyPrice: number;
    yearlyPrice: number;
    userLimit: number;
    storageLimit?: number;
    isPopular?: boolean;
    features: string[];
}

export interface BillingTransaction {
    id: string;
    planName: string;
    amount: number;
    status: string;
    billingCycle: string;
    paymentMethod?: string | null;
    description?: string | null;
    createdAt: string;
}

export const planKeys = {
    all: ['subscription', 'plans'] as const,
    transactions: ['subscription', 'transactions'] as const,
};

export function usePlans() {
    return useQuery({
        queryKey: planKeys.all,
        queryFn: () => api.get<Plan[]>('/auth/subscription/plans'),
        staleTime: 10 * 60 * 1000,
    });
}

export function useBillingHistory() {
    return useQuery({
        queryKey: planKeys.transactions,
        queryFn: () => api.get<BillingTransaction[]>('/auth/subscription/transactions'),
        staleTime: 60 * 1000,
    });
}

export function useSubscribeToPlan() {
    return useMutation({
        mutationFn: async ({ planId, period }: { planId: string; period: 'monthly' | 'yearly' }) => {
            const response = await api.post<{
                url: string;
            }>('/auth/subscription/upgrade', { planName: planId, period });

            if (response.url) {
                window.location.href = response.url;
            }
            return response;
        },
        onError: (error) => {
            toast.error(getErrorMessage(error));
        },
    });
}
