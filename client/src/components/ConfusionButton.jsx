export default function ConfusionButton({ disabled, onClick }) {
    return (
        <button
            disabled={disabled}
            onClick={onClick}
            style={{
                fontSize: 28,
                padding: "16px 32px",
                borderRadius: 12,
                border: "none",
                background: disabled ? "#9ca3af" : "#dc2626",
                color: "white",
                cursor: disabled ? "not-allowed" : "pointer",
            }}
        >
            ✋ Didn't understand
        </button>
    );
}