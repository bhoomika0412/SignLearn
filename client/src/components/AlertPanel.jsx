export default function AlertPanel({ alerts }) {
    return (
        <div>
            <h3>Student alerts</h3>
            {alerts.length === 0 && <p>No alerts yet.</p>}
            {alerts.map((a, i) => (
                <div
                    key={i}
                    style={{
                        background: "#fef3c7",
                        border: "2px solid #f59e0b",
                        borderRadius: 8,
                        padding: 12,
                        marginBottom: 8,
                        fontSize: 20,
                    }}
                >
                    ⚠ {a.student} missed: "{a.sentence}" <small>({a.time})</small>
                </div>
            ))}
        </div>
    );
}