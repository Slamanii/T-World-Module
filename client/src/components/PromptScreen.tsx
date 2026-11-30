// PromptScreen.tsx
import { useState } from "react";
import { api } from "../services/apiClient";
import { useAuth } from "../context/AuthContext";

export function PromptScreen() {
    const { requireAuth, refreshBalance } = useAuth();
    const [content, setContent] = useState("");
    const [contentId, setContentId] = useState<string | null>(null);
    const [summary, setSummary] = useState<string | null>(null);
    const [tokensAwarded, setTokensAwarded] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    function handleCreate() {
        requireAuth(async () => {
            setError(null);
            try {
                const item = await api.createPrompt(content);
                setContentId(item._id);
                setSummary(null);
                setTokensAwarded(null);
            } catch (err: any) { setError(err.message); }
        });
    }

    async function handleSummarize() {
        requireAuth(async () => {
            setLoading(true);
            setError(null);
            setSummary(null);
            setTokensAwarded(null);
            try {
                const item = await api.createPrompt(content);
                setContentId(item._id);

                const result = await api.summarize(item._id, { tone: "neutral", length: "medium" });
                setSummary(result.output);
                setTokensAwarded(result.tokensAwarded);
                await refreshBalance();
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        });
    }

    return (
        <div style={{ maxWidth: 480 }}>
            <h2>Prompt</h2>
            <textarea value={content} onChange={e => setContent(e.target.value)} maxLength={500} rows={6} style={{ width: "100%" }} placeholder="Write something, up to 500 characters" />
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <button onClick={handleSummarize} disabled={!content.trim() || loading}>{loading ? "Summarizing..." : "Summarize with AI"}</button>
            </div>
            {summary && (
                <div style={{ marginTop: 16 }}>
                    <h3>Summary</h3>
                    <p>{summary}</p>
                    {tokensAwarded !== null && <p>Tokens awarded: {tokensAwarded}</p>}
                </div>
            )}
            {error && <p style={{ color: "red" }}>{error}</p>}
        </div>
    );
}