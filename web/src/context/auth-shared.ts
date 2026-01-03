import { createContext, useContext } from 'react';

// Định nghĩa kiểu User dựa trên Prisma (hoặc lấy từ Eden nếu có thể)
export interface User {
    id: string;
    email: string;
    username: string | null;
    fullName: string | null;
    avatar: string | null;
    roles: string[];
}

export interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<any>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
