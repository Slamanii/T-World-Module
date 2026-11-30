export function Avatar({ src, size = 36 }: { src?: string | null; size?: number }) {
    return src ? (
        <img src={src} alt="avatar" width={size} height={size} style={{ borderRadius: "50%", objectFit: "cover" }} />
    ) : (
        <div style={{
            width: size, height: size, borderRadius: "50%", background: "#ccc",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.4,
        }}>?</div>
    );
}