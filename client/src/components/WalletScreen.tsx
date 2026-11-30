// WalletScreen.tsx
import { useState } from "react";
import { api } from "../services/apiClient";
import { useAuth } from "../context/AuthContext";
import type { TokenTransaction } from "../types";

export function WalletScreen() {
    const { requireAuth, refreshBalance } = useAuth();
    const [toAsset, setToAsset] = useState<"MOCK_USDT" | "MOCK_ETH">("MOCK_USDT");
    const [amount, setAmount] = useState("");
    const [conversionId, setConversionId] = useState<string | null>(null);
    const [result, setResult] = useState<any>(null);
    const [history, setHistory] = useState<TokenTransaction[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    function handleConvert() {
        requireAuth(async () => {
            setError(null);
            try {
                const conversion = await api.convert("USAGE_TOKEN", toAsset, Number(amount));
                setConversionId(conversion._id);
                setResult(conversion);
                refreshBalance();
            } catch (err: any) { setError(err.message); }
        });
    }

    function handleWithdraw() {
        if (!conversionId) return;
        requireAuth(async () => {
            setError(null);
            try { setResult(await api.withdraw(conversionId)); }
            catch (err: any) { setError(err.message); }
        });
    }

    function handleViewHistory() {
        requireAuth(async () => {
            setError(null);
            try { setHistory(await api.getHistory()); }
            catch (err: any) { setError(err.message); }
        });
    }

    return (
        <div style={{ maxWidth: 480 }}>
            <h2>Wallet</h2>
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                <select value={toAsset} onChange={e => setToAsset(e.target.value as "MOCK_USDT" | "MOCK_ETH")}>
                    <option value="MOCK_USDT">MOCK_USDT</option>
                    <option value="MOCK_ETH">MOCK_ETH</option>
                </select>
                <input type="number" placeholder="Token amount" value={amount} onChange={e => setAmount(e.target.value)} />
                <button onClick={handleConvert}>Convert</button>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
                <button onClick={handleWithdraw} disabled={!conversionId}>Withdraw</button>
                <button onClick={handleViewHistory}>View History</button>
            </div>

            {result && <pre>{JSON.stringify(result, null, 2)}</pre>}

            {history && (
                <table style={{ width: "100%", marginTop: 16, borderCollapse: "collapse" }}>
                    <thead><tr><th>Type</th><th>Source</th><th>Amount</th><th>Balance After</th><th>Date</th></tr></thead>
                    <tbody>
                        {history.map(tx => (
                            <tr key={tx._id}>
                                <td>{tx.type}</td><td>{tx.source}</td><td>{tx.amount}</td><td>{tx.balanceAfter}</td>
                                <td>{new Date(tx.createdAt).toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
            {error && <p style={{ color: "red" }}>{error}</p>}
        </div>
    );
}