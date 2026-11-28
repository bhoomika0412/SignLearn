export default function AlertPanel({ alerts = [] }) {
    if (alerts.length === 0) {
        return <p className="muted">No alerts yet. Students’ “Didn’t understand” taps show up here.</p>;
    }

    return (
        <div style={{ display: "grid", gap: 12 }}>
            {alerts.map((a, i) => (
                <div
                    key={i}
                    style={{
                        background: "#fffbeb",
                        border: "2px solid #f59e0b",
                        borderRadius: 14,
                        padding: "14px 16px",
                        color: "#0f172a",
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: 12,
                            fontWeight: 700,
                        }}
                    >
                        <span>⚠️ {a.student || "A student"} didn’t understand</span>
                        <span style={{ color: "#92400e", fontWeight: 400 }}>{a.time}</span>
                    </div>
                    {a.sentence && (
                        <p style={{ margin: "8px 0 0", fontSize: 20 }}>“{a.sentence}”</p>
                    )}
                </div>
            ))}
        </div>
    );
}