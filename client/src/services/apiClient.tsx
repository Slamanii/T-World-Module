import type { ContentItem, TokenTransaction, ContractConversion, ExchangeRate, Wallet, AuthResponse, User } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";
const ACCESS_KEY = "accessToken";
const REFRESH_KEY = "refreshToken";

function getAccessToken() { return localStorage.getItem(ACCESS_KEY); }
function getRefreshToken() { return localStorage.getItem(REFRESH_KEY); }
function setTokens(a: string, r: string) { localStorage.setItem(ACCESS_KEY, a); localStorage.setItem(REFRESH_KEY, r); }
function clearTokens() { localStorage.removeItem(ACCESS_KEY); localStorage.removeItem(REFRESH_KEY); }

// apiClient has no component to push state into directly, so it announces this
// over a DOM event instead, AuthContext listens for it.
export const AUTH_REQUIRED_EVENT = "auth:required";
function announceAuthRequired() { window.dispatchEvent(new Event(AUTH_REQUIRED_EVENT)); }

let refreshInFlight: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return false;
    if (!refreshInFlight) {
        refreshInFlight = fetch(`${API_BASE_URL}/auth/refresh`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refreshToken }),
        }).then(async (res) => {
            if (!res.ok) return false;
            const data = await res.json();
            setTokens(data.accessToken, data.refreshToken);
            return true;
        }).catch(() => false).finally(() => { refreshInFlight = null; });
    }
    return refreshInFlight;
}

async function request<T>(path: string, options: RequestInit = {}, _retried = false): Promise<T> {
    const token = getAccessToken();
    
    const isFormData = options.body instanceof FormData;
    
    const headers: Record<string, string> = {
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...(options.headers as Record<string, string> ?? {}),
    };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });

    if (res.status === 401 && !_retried) {
        if (await tryRefresh()) return request<T>(path, options, true);
        clearTokens();
        announceAuthRequired();
        throw new Error("Not authenticated");
    }

    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Request failed");
    return data as T;
}

export const api = {
    
    signup: (email: string, password: string) =>
        request<AuthResponse>("/auth/signup", { method: "POST", body: JSON.stringify({ email, password }) })
            .then(r => { setTokens(r.accessToken, r.refreshToken); return r; }),
    
            login: (email: string, password: string) =>
        request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) })
            .then(r => { setTokens(r.accessToken, r.refreshToken); return r; }),
    
            getMe: () => request<Pick<User, "_id" | "email" | "role" | "tokenBalance">>("/auth/me"),
    
            logout: clearTokens,
    
            isLoggedIn: () => !!getAccessToken(),

    
            createPrompt: (content: string) => request<ContentItem>("/content", { method: "POST", body: JSON.stringify({ content }) }),
    
            summarize: (contentId: string, opts: { tone?: string; length?: string } = {}) =>
        request<{ output: string; latencyMs: number; tokensAwarded: number; totalTokenBalance: number }>(
            `/content/${contentId}/ai/summarize`, { method: "POST", body: JSON.stringify(opts) }
        ),

    
        getBalance: () => request<{ tokenBalance: string }>("/tokens/balance"),
    
        getHistory: () => request<TokenTransaction[]>("/tokens/history"),
    
        getWallet: () => request<Wallet>("/tokens/wallet"),
    
        getRates: () => request<ExchangeRate[]>("/tokens/rates"),
    
        convert: (fromToken: string, toAsset: string, amount: number) =>
        request<ContractConversion>("/tokens/convert", { method: "POST", body: JSON.stringify({ fromToken, toAsset, amount }) }),
    
        withdraw: (conversionId: string) =>
        request<{ status: string; network: string; txHashMock: string }>("/tokens/withdraw", { method: "POST", body: JSON.stringify({ conversionId }) }),
    
        adminCredit: (amount: number) =>
        request<{ transaction: TokenTransaction; txHashMock: string }>("/tokens/admin-credit", { method: "POST", body: JSON.stringify({ amount }) }),
    
        uploadAvatar: (file: File) => {
    
            const form = new FormData();
    
            form.append("file", file);
    
            return request<{ avatar: string }>("/users/avatar", { method: "POST", body: form });
},

};