export default function MicButton({ listening, onStart, onStop, supported }) {
    if (!supported) {
        return <p style={{ color: "#b45309" }}>Speech needs Chrome. Use the typing box below.</p>;
    }
    return (
        <button
            onClick={listening ? onStop : onStart}
            style={{
                fontSize: 24,
                padding: "16px 32px",
                borderRadius: 999,
                border: "none",
                color: "white",
                background: listening ? "#dc2626" : "#16a34a",
                cursor: "pointer",
            }}
        >
            {listening ? "⏹ Stop mic" : "🎤 Start mic"}
        </button>
    );
}