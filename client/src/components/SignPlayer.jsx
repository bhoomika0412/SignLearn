import { useEffect, useState } from "react";
import FingerSpell from "./FingerSpell";

const PICTURE_MS = 2000;

export default function SignPlayer({ tokens = [] }) {
    const [idx, setIdx] = useState(0);
    const [round, setRound] = useState(0); // bumps on "Replay" to restart cleanly

    // a new sentence starts again from the first word
    useEffect(() => {
        setIdx(0);
        setRound(0);
    }, [tokens]);

    const done = tokens.length > 0 && idx >= tokens.length;
    const cur = tokens[idx];
    const next = () => setIdx((i) => i + 1);

    // pictures have no end event, so advance on a timer
    const isPicture = cur?.type === "sign" && !cur.entry.clip && cur.entry.image;
    useEffect(() => {
        if (!isPicture) return;
        const t = setTimeout(next, PICTURE_MS);
        return () => clearTimeout(t);
    }, [idx, round, isPicture]);

    if (!tokens.length) {
        return (
            <div style={panel}>
                <p style={{ fontSize: 28, color: "#9ca3af" }}>Waiting for the teacher...</p>
            </div>
        );
    }

    return (
        <div style={panel}>
            {/* word strip: current word highlighted */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", marginBottom: 16 }}>
                {tokens.map((t, i) => (
                    <span
                        key={i}
                        style={{
                            fontSize: 24,
                            fontWeight: i === idx ? 800 : 500,
                            color: i === idx ? "#fbbf24" : i < idx ? "#4ade80" : "#6b7280",
                        }}
                    >
                        {t.word}
                    </span>
                ))}
            </div>

            <div style={{ minHeight: 340, display: "grid", placeItems: "center", width: "100%" }}>
                {done ? (
                    <button
                        onClick={() => {
                            setIdx(0);
                            setRound((r) => r + 1);
                        }}
                        style={{ fontSize: 24, padding: "14px 28px", borderRadius: 12, border: "none", cursor: "pointer" }}
                    >
                        ↻ Replay
                    </button>
                ) : cur.type === "spell" ? (
                    <FingerSpell key={`${round}-${idx}`} word={cur.word} onDone={next} />
                ) : cur.entry.clip ? (
                    <div style={{ textAlign: "center" }}>
                        <video
                            key={`${round}-${idx}`}
                            src={`/signs/clips/${cur.entry.clip}`}
                            autoPlay
                            muted
                            playsInline
                            onEnded={next}
                            onError={next}
                            style={{ width: 380, maxWidth: "100%", borderRadius: 12, background: "#000" }}
                        />
                        <div style={{ fontSize: 36, fontWeight: 800, marginTop: 10 }}>{cur.word}</div>
                    </div>
                ) : (
                    <div style={{ textAlign: "center" }}>
                        <img
                            src={`/signs/images/${cur.entry.image}`}
                            alt={cur.word}
                            style={{ width: 340, maxWidth: "100%", borderRadius: 12 }}
                        />
                        <div style={{ fontSize: 36, fontWeight: 800, marginTop: 10 }}>{cur.word}</div>
                    </div>
                )}
            </div>
        </div>
    );
}

const panel = {
    background: "#111827",
    borderRadius: 16,
    padding: 20,
    textAlign: "center",
    minHeight: 460,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
};