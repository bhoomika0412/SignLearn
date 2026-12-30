import { useEffect, useRef, useState } from "react";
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

    const box = useRef(null);
    const [full, setFull] = useState(false);

    useEffect(() => {
        const onChange = () => setFull(document.fullscreenElement === box.current);
        document.addEventListener("fullscreenchange", onChange);
        return () => document.removeEventListener("fullscreenchange", onChange);
    }, []);

    const toggleFull = () =>
        document.fullscreenElement ? document.exitFullscreen() : box.current.requestFullscreen();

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

    return (
        <div ref={box} className="sign-box" style={panel}>
            <style>{fullCss}</style>
            <button type="button" onClick={toggleFull} style={fullButton}>
                {full ? "Exit full screen" : "⛶ Full screen"}
            </button>

            {!tokens.length ? (
                <p style={{ fontSize: 28, color: "#3E4947" }}>Waiting for the teacher...</p>
            ) : (
                <>
                    {/* word strip: current word highlighted */}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", marginBottom: 16 }}>
                        {tokens.map((t, i) => (
                            <span
                                key={i}
                                style={{
                                    fontSize: 24,
                                    fontWeight: i === idx ? 800 : 500,
                                    color: i === idx ? "#005C55" : i < idx ? "#15803D" : "#6b7280",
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
                </>
            )}
        </div>
    );
}

const fullCss = `
.sign-box:fullscreen { justify-content: center; overflow: auto; border-radius: 0; }
.sign-box:fullscreen video, .sign-box:fullscreen img { width: auto !important; height: 55vh; }
`;

const fullButton = {
    alignSelf: "flex-end",
    marginBottom: 12,
    padding: "8px 14px",
    borderRadius: 12,
    border: "1px solid #D5DEDC",
    background: "#FFFFFF",
    color: "#005C55",
    fontWeight: 600,
    cursor: "pointer",
};

const panel = {
    background: "#F1F5F4",
    color: "#12201E",
    borderRadius: 16,
    padding: 20,
    textAlign: "center",
    minHeight: 460,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
};