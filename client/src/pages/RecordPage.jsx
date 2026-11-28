import { useEffect, useMemo, useRef, useState } from "react";
import { words } from "../data/words";
import { clipFiles, alphabetFiles } from "../data/clips";

// demo words first, then the other keyword words, then everything else
const PRIORITY = [
    "heart", "blood", "body", "pump", "oxygen", "nose", "lung", "breathe",
    "hand", "soap", "germ", "wash", "remove", "brain", "nerve", "pain",
    "water", "fruit", "vegetable", "strong",
];

const have = new Set(
    [...clipFiles, ...alphabetFiles].map((f) => f.replace(/\.[^.]+$/, "").toLowerCase())
);

export default function RecordPage() {
    const list = useMemo(() => {
        const rank = (w) => {
            const i = PRIORITY.indexOf(w.word);
            return i >= 0 ? i : w.isKeyword ? 100 : 200;
        };
        const sorted = [...words].sort((a, b) => rank(a) - rank(b));
        const letters = "abcdefghijklmnopqrstuvwxyz".split("").map((l) => ({
            word: `letter_${l}`,
            meaning: `Fingerspelling letter ${l.toUpperCase()}`,
            image: null,
            isKeyword: false,
        }));
        return [...letters, ...sorted];
    }, []);

    const [idx, setIdx] = useState(0);
    const [saved, setSaved] = useState({});
    const [phase, setPhase] = useState("idle"); // idle | countdown | recording | review
    const [count, setCount] = useState(3);
    const [url, setUrl] = useState(null);
    const [error, setError] = useState("");

    const liveRef = useRef(null);
    const streamRef = useRef(null);
    const recRef = useRef(null);
    const chunksRef = useRef([]);
    const timers = useRef([]);

    const cur = list[idx];
    const isDone = (w) => have.has(w) || saved[w];

    const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
    const clearTimers = () => {
        timers.current.forEach(clearTimeout);
        timers.current = [];
    };

    useEffect(() => {
        navigator.mediaDevices
            .getUserMedia({ video: { width: 1280, height: 720 }, audio: false })
            .then((stream) => {
                streamRef.current = stream;
                if (liveRef.current) liveRef.current.srcObject = stream;
            })
            .catch(() =>
                setError("Camera blocked or not found. Allow the camera (lock icon in the address bar) and reload.")
            );
        return () => {
            clearTimers();
            streamRef.current?.getTracks().forEach((t) => t.stop());
        };
    }, []);

    const discard = () => {
        if (url) URL.revokeObjectURL(url);
        setUrl(null);
        setPhase("idle");
    };

    const stop = () => {
        clearTimers();
        if (recRef.current?.state === "recording") recRef.current.stop();
    };

    const startRec = () => {
        const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
            ? "video/webm;codecs=vp9"
            : "video/webm";
        const rec = new MediaRecorder(streamRef.current, {
            mimeType: mime,
            videoBitsPerSecond: 1_500_000,
        });
        chunksRef.current = [];
        rec.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data);
        rec.onstop = () => {
            const blob = new Blob(chunksRef.current, { type: "video/webm" });
            setUrl(URL.createObjectURL(blob));
            setPhase("review");
        };
        recRef.current = rec;
        rec.start();
        setPhase("recording");
        later(stop, 4000); // auto-stop after 4 seconds
    };

    const begin = () => {
        if (!streamRef.current) return;
        discard();
        setPhase("countdown");
        setCount(3);
        later(() => setCount(2), 1000);
        later(() => setCount(1), 2000);
        later(startRec, 3000);
    };

    const goNext = () => {
        discard();
        for (let i = 1; i <= list.length; i++) {
            const n = (idx + i) % list.length;
            if (!isDone(list[n].word)) {
                setIdx(n);
                return;
            }
        }
    };

    const save = () => {
        const a = document.createElement("a");
        a.href = url;
        a.download = `${cur.word}.webm`;
        a.click();
        setSaved((s) => ({ ...s, [cur.word]: true }));
        goNext();
    };

    const doneCount = list.filter((w) => isDone(w.word)).length;

    return (
        <div style={{ display: "flex", gap: 20, padding: 20, height: "100vh", boxSizing: "border-box" }}>
            {/* word list */}
            <div style={{ width: 240, overflowY: "auto" }}>
                <h3>
                    Clips {doneCount}/{list.length}
                </h3>
                {list.map((w, i) => (
                    <div
                        key={w.word}
                        onClick={() => {
                            discard();
                            setIdx(i);
                        }}
                        style={{
                            padding: "6px 10px",
                            cursor: "pointer",
                            borderRadius: 6,
                            background: i === idx ? "#374151" : "transparent",
                            color: isDone(w.word) ? "#4ade80" : "inherit",
                        }}
                    >
                        {isDone(w.word) ? "✓ " : ""}
                        {w.word}
                        {w.isKeyword ? " ★" : ""}
                    </div>
                ))}
            </div>

            {/* studio */}
            <div style={{ flex: 1, maxWidth: 800 }}>
                <h1 style={{ margin: 0 }}>{cur.word}</h1>
                <p style={{ margin: "4px 0 12px", color: "#9ca3af" }}>{cur.meaning}</p>
                <p style={{ color: "#fbbf24", margin: "0 0 12px" }}>
                    Check this sign in the ISLRTC dictionary or with an ISL user before recording.
                </p>
                {error && <p style={{ color: "#f87171" }}>{error}</p>}

                <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                    <div style={{ position: "relative", flex: 1 }}>
                        <video
                            ref={liveRef}
                            autoPlay
                            muted
                            playsInline
                            style={{
                                width: "100%",
                                borderRadius: 10,
                                background: "#000",
                                transform: "scaleX(-1)",
                                display: phase === "review" ? "none" : "block",
                            }}
                        />
                        {phase === "review" && url && (
                            <video src={url} autoPlay loop muted playsInline style={{ width: "100%", borderRadius: 10 }} />
                        )}
                        {phase === "countdown" && (
                            <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: 120, fontWeight: 700 }}>
                                {count}
                            </div>
                        )}
                        {phase === "recording" && (
                            <div style={{ position: "absolute", top: 12, left: 12, background: "#dc2626", padding: "4px 10px", borderRadius: 6 }}>
                                ● REC
                            </div>
                        )}
                    </div>
                    {cur.image && (
                        <img src={`/signs/images/${cur.image}`} alt={cur.word} style={{ width: 160, borderRadius: 10 }} />
                    )}
                </div>

                <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                    {(phase === "idle" || phase === "review") && (
                        <button onClick={begin} style={btn("#2563eb")}>
                            {phase === "review" ? "Retake" : "Record (3-2-1)"}
                        </button>
                    )}
                    {phase === "recording" && (
                        <button onClick={stop} style={btn("#dc2626")}>Stop</button>
                    )}
                    {phase === "review" && (
                        <button onClick={save} style={btn("#16a34a")}>Save {cur.word}.webm and next</button>
                    )}
                    <button onClick={goNext} style={btn("#4b5563")}>Skip</button>
                </div>

                <p style={{ color: "#9ca3af", marginTop: 14 }}>
                    Stand back so your head to waist and both hands are in frame, with a plain background and light on your face.
                    Start in a resting pose, sign once, and hold the end for a second.
                </p>
            </div>
        </div>
    );
}

const btn = (bg) => ({
    background: bg,
    color: "white",
    border: "none",
    padding: "12px 18px",
    fontSize: 17,
    borderRadius: 8,
    cursor: "pointer",
});