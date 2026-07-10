// src/lib/hooks/use-project-invites.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/lib/api/request';
import type { ProjectMemberRole } from '@/lib/types/index';

export const invitesKeys = {
    all: ['project-invites'] as const,
    list: (projectId: string) => [...invitesKeys.all, 'list', projectId] as const,
    detail: (token: string) => [...invitesKeys.all, 'detail', token] as const,
};

export interface ProjectInvite {
    id: string;
    email: string;
    role: ProjectMemberRole;
    createdAt: string;
    expiresAt: string;
    invitedBy: {
        id: string;
        firstName: string;
        lastName: string;
    };
}

export interface VerifiedInvite {
    email: string;
    companyId: string;
    companyName: string;
    companyCode: string;
    projectId: string;
    projectName: string;
    invitedBy: string;
    role: ProjectMemberRole;
}

// 1. Get all pending project invites
export function useProjectInvites(projectId: string) {
    return useQuery({
        queryKey: invitesKeys.list(projectId),
        queryFn: () => api.get<ProjectInvite[]>(`/projects/${projectId}/invites`),
        enabled: !!projectId,
    });
}

// 2. Send project invite
export function useSendProjectInvite() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, email, role }: { projectId: string; email: string; role?: ProjectMemberRole }) => {
            return api.post<{ message: string; invite: ProjectInvite }>(`/projects/${projectId}/invites/send`, { email, role });
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: invitesKeys.list(variables.projectId) });
            toast.success(data.message || 'Invitation sent successfully!');
        },
        onError: (error) => {
            toast.error(getErrorMessage(error));
        },
    });
}

// 3. Revoke/delete pending invite
export function useRevokeProjectInvite() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ projectId, inviteId }: { projectId: string; inviteId: string }) => {
            return api.delete<{ message: string }>(`/projects/${projectId}/invites/${inviteId}`);
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: invitesKeys.list(variables.projectId) });
            toast.success(data.message || 'Invitation revoked successfully!');
        },
        onError: (error) => {
            toast.error(getErrorMessage(error));
        },
    });
}

// 4. Verify project invite token (Public)
export function useVerifyProjectInvite(token: string, enabled = true) {
    return useQuery({
        queryKey: invitesKeys.detail(token),
        queryFn: () => api.get<VerifiedInvite>(`/auth/invite/verify`, { token }),
        enabled: !!token && enabled,
        retry: false,
    });
}

// 5. Accept project invite (Logged-in)
export function useAcceptProjectInvite() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ token }: { token: string }) => {
            return api.post<{ success: boolean; message: string; projectId: string }>(`/projects/invites/accept`, { token });
        },
        onSuccess: (data) => {
            // Invalidate project detail query
            queryClient.invalidateQueries({ queryKey: ['projects'] });
            toast.success(data.message || 'Successfully joined project!');
        },
        onError: (error) => {
            toast.error(getErrorMessage(error));
        },
    });
}
