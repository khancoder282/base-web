import React from 'react';
import { fetch } from '../utils/eden';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AuthContext, type User } from './auth-shared';

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const queryClient = useQueryClient();

    const { data: user, isLoading, refetch } = useQuery({
        queryKey: ['auth-me'],
        queryFn: async () => {
            const { data, error } = await fetch('/api/auth/me', {
                method: 'GET'
            });
            if (error) return null;
            return data as User;
        },
        retry: false,
        staleTime: 1000 * 60 * 5, // 5 minutes
    });

    const login = async (email: string, password: string) => {
        const { data, error } = await fetch('/api/auth/login', {
            method: 'POST',
            body: { email, password }
        });

        if (error) {
            const errorMsg = typeof error.value === 'string' ? error.value : JSON.stringify(error.value);
            throw new Error(errorMsg || 'Login failed');
        }

        await refetch();
        return data;
    };

    const logout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        queryClient.setQueryData(['auth-me'], null);
        window.location.assign('/login');
    };

    const value = {
        user: user || null,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        refreshUser: async () => { await refetch(); }
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
