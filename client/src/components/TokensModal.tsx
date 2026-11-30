import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/apiClient";
import { UserRole } from "../types";

export function TokensModal({ open, onClose }: { open: boolean; onClose: () => void }) {
    const { user, balance, refreshBalance } = useAuth();
    const [amount, setAmount] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    if (!open) return null;
    const isAdmin = user?.role === UserRole.ADMIN;

    async function handleCredit() {
        setError(null);
        setSuccess(null);
        try {
            await api.adminCredit(Number(amount));
            setSuccess("Credited successfully");
            setAmount("");
            refreshBalance();
        } catch (err: any) {
            setError(err.message);
        }
    }

    return (
        <div style={overlay}>
            <div style={modal}>
                <h3>Token Balance</h3>
                <p>{balance ?? "..."}</p>
                <hr style={{ margin: "16px 0" }} />
                <h4>Credit Tokens</h4>
                {!isAdmin ? (
                    <p>Only admin can credit tokens.</p>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
                        <input type="number" placeholder="Amount" value={amount} onChange={e => setAmount(e.target.value)} style={{ textAlign: "center" }} />
                        <button onClick={handleCredit} disabled={!amount}>Credit to admin account</button>
                        {success && <p style={{ color: "green" }}>{success}</p>}
                        {error && <p style={{ color: "red" }}>{error}</p>}
                    </div>
                )}
                <button onClick={onClose} style={{ marginTop: 16 }}>Close</button>
            </div>
        </div>
    );
}

const overlay: React.CSSProperties = { position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center" };
const modal: React.CSSProperties = { background: "white", padding: 24, borderRadius: 8, minWidth: 320, textAlign: "center" };