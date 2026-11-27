export default function LiveCaption({ text }) {
    return (
        <p
            style={{
                fontSize: 40,
                lineHeight: 1.3,
                fontWeight: 700,
                background: "#111827",
                color: "#fde047",
                padding: 24,
                borderRadius: 12,
                minHeight: 120,
            }}
        >
            {text || "Waiting for teacher..."}
        </p>
    );
}