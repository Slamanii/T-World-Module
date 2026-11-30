import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Avatar } from "./Avatar";





export function AuthModal() {
    const { isLoggedIn, user, authModalOpen, closeAuthModal, login, logout, uploadAvatar } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);

    if (!authModalOpen) return null;

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        try {
            await login(email, password);
        } catch (err: any) {
            setError(err.message);
        }
    }

    async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        setError(null);
        try {
            await uploadAvatar(file);
        } catch (err: any) {
            setError(err.message);
        }
    }

    return (
        <div style={overlay}>
            <div style={modal}>
                {isLoggedIn ? (
                    <>
                        <Avatar src={user?.avatar} size={64} />
                        <p>Signed in as {user?.email}</p>
                        <label style={{ display: "block", marginBottom: 8 }}>
                            Change avatar
                            <input type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: "block" }} />
                        </label>
                        <button onClick={() => { logout(); closeAuthModal(); }}>Logout</button>
                        <button onClick={closeAuthModal}>Close</button>
                    </>
                ) : (
                    <>
                        <p style={{ fontSize: 13, color: "#666" }}>
                            Enter your email and password, a new account is created automatically the first time.
                        </p>
                        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
                            <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} />
                            <button type="submit">Continue</button>
                        </form>
                        {error && <p style={{ color: "red" }}>{error}</p>}
                        <button onClick={closeAuthModal} style={{ marginTop: 8 }}>Cancel</button>
                    </>
                )}
            </div>
        </div>
    );
}

const overlay: React.CSSProperties = { position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center" };
const modal: React.CSSProperties = { background: "white", padding: 24, borderRadius: 8, minWidth: 320 };