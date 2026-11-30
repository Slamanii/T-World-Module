import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api, AUTH_REQUIRED_EVENT } from "../services/apiClient";
import type { User } from "../types";

type AuthUser = Pick<User, "_id" | "email" | "role" | "tokenBalance" | "avatar">;

type AuthContextValue = {
    isLoggedIn: boolean;
    user: AuthUser | null;
    balance: string | null;
    authModalOpen: boolean;
    openAuthModal: () => void;
    closeAuthModal: () => void;
    requireAuth: (action: () => void) => void;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    refreshBalance: () => Promise<void>;
    uploadAvatar: (file: File) => Promise<void>; 
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [isLoggedIn, setIsLoggedIn] = useState(api.isLoggedIn());
    const [user, setUser] = useState<AuthUser | null>(null);
    const [balance, setBalance] = useState<string | null>(null);
    const [authModalOpen, setAuthModalOpen] = useState(false);

    useEffect(() => {
        function handleAuthRequired() {
            setIsLoggedIn(false);
            setUser(null);
            setBalance(null);
            setAuthModalOpen(true);
        }
        window.addEventListener(AUTH_REQUIRED_EVENT, handleAuthRequired);
        return () => window.removeEventListener(AUTH_REQUIRED_EVENT, handleAuthRequired);
    }, []);

    useEffect(() => {
        if (isLoggedIn) {
            api.getMe().then(setUser).catch(() => {});
            refreshBalance();
        }
    }, [isLoggedIn]);

    async function refreshBalance() {
        try {
            const { tokenBalance } = await api.getBalance();
            setBalance(tokenBalance);
        } catch {
            // a 401 here already fires AUTH_REQUIRED_EVENT via apiClient
        }
    }

  async function uploadAvatar(file: File) {
    const { avatar } = await api.uploadAvatar(file);
    setUser(prev => prev ? { ...prev, avatar } : prev);
}

    function openAuthModal() { setAuthModalOpen(true); }
    function closeAuthModal() { setAuthModalOpen(false); }

    function requireAuth(action: () => void) {
        if (!isLoggedIn) { openAuthModal(); return; }
        action();
    }

    async function login(email: string, password: string) {
        const result = await api.login(email, password);
        setUser(result.user);
        setIsLoggedIn(true);
        setAuthModalOpen(false);
    }


    function logout() {
        api.logout();
        setIsLoggedIn(false);
        setUser(null);
        setBalance(null);
    }

  return (
    <AuthContext.Provider value={{
        isLoggedIn, user, balance, authModalOpen,
        openAuthModal, closeAuthModal, requireAuth,
        login, logout, refreshBalance, uploadAvatar,
    }}>
        {children}
    </AuthContext.Provider>
);
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}