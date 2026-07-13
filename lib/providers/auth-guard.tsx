// src/lib/providers/auth-guard.tsx
'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/auth-store';

const publicRoutes = [
    '/login',
    '/register',
    '/register/company',
    '/register/user',
    '/forgot-password',
    '/reset-password',
];

const authRoutes = [
    '/login',
    '/register',
    '/register/company',
    '/register/user',
];

interface AuthGuardProps {
    children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
    const router = useRouter();
    const pathname = usePathname();
    const { isAuthenticated, token } = useAuthStore();

    useEffect(() => {
        // Wait a tick for Zustand persist to rehydrate from localStorage
        const timer = setTimeout(() => {
            const storeState = useAuthStore.getState();
            const storedToken = localStorage.getItem('authToken');

            const hasAuth = storeState.isAuthenticated || !!storeState.token || !!storedToken;
            const isPublicRoute = publicRoutes.some((route) => pathname.startsWith(route));
            const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

            // If on auth route and authenticated, redirect to dashboard
            if (isAuthRoute && hasAuth) {
                router.replace('/dashboard');
                return;
            }

            // If on protected route and not authenticated, redirect to login
            if (!isPublicRoute && !hasAuth) {
                router.replace('/login');
                return;
            }
        }, 50);

        return () => clearTimeout(timer);
    }, [isAuthenticated, token, pathname, router]);

    return <>{children}</>;
}