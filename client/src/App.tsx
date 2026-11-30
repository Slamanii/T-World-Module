import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AuthModal } from "./components/AuthModal";
import { TokensModal } from "./components/TokensModal";
import { PromptScreen } from "./components/PromptScreen";
import { WalletScreen } from "./components/WalletScreen";
import { Avatar } from "./components/Avatar";
import type { User } from "./types";


export type AuthUser = Pick<User, "_id" | "email" | "role" | "tokenBalance" | "avatar">;

//The shell provides a clickable component for avatar updates, tab switching, login & logout
function Shell() {
    const { isLoggedIn, user, balance, requireAuth, openAuthModal, logout } = useAuth();
    const [tab, setTab] = useState<"prompt" | "wallet">("prompt");
    const [tokensModalOpen, setTokensModalOpen] = useState(false);

    return (
        <div>
            <header style={{ display: "flex", justifyContent: "space-between", padding: "12px 20px", borderBottom: "1px solid #ddd" }}>
                <nav style={{ display: "flex", gap: 12 }}>
                    <button onClick={() => setTab("prompt")} disabled={tab === "prompt"}>Prompt</button>
                    <button onClick={() => setTab("wallet")} disabled={tab === "wallet"}>Wallet</button>
                </nav>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <button onClick={() => requireAuth(() => setTokensModalOpen(true))}>
                        Balance: {isLoggedIn ? (balance ?? "...") : "Sign in"}
                    </button>
                    <button onClick={openAuthModal} style={{ border: "none", background: "none", padding: 0, cursor: "pointer" }}>
                        <Avatar src={user?.avatar} />
                    </button>
                </div>
            </header>

            <main style={{ padding: 20 }}>
                {tab === "prompt" ? <PromptScreen /> : <WalletScreen />}
            </main>

            <AuthModal />
            <TokensModal open={tokensModalOpen} onClose={() => setTokensModalOpen(false)} />
        </div>
    );
}

export default function App() {
    return <AuthProvider><Shell /></AuthProvider>;
}