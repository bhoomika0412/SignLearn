import { useEffect, useRef, useState } from "react";
import { alphabetFiles } from "../data/clips";

const byLetter = Object.fromEntries(
    alphabetFiles.map((f) => [
        f.replace(/\.[^.]+$/, "").replace(/^letter_/i, "").toLowerCase(),
        f,
    ])
);

const isVideo = (f) => /\.(webm|mp4)$/i.test(f);

export default function FingerSpell({ word, text, letters, onDone, letterMs = 1800 }) {
    const full = String(word ?? text ?? (Array.isArray(letters) ? letters.join("") : ""));
    const chars = full.toLowerCase().split("").filter((c) => /[a-z]/.test(c));
    const [i, setI] = useState(0);
    const doneRef = useRef(onDone);

    useEffect(() => {
        doneRef.current = onDone;
    }, [onDone]);

    // move to the next letter every letterMs, then report done
    useEffect(() => {
        setI(0);
        if (!chars.length) {
            doneRef.current?.();
            return;
        }
        let n = 0;
        const timer = setInterval(() => {
            n += 1;
            if (n >= chars.length) {
                clearInterval(timer);
                doneRef.current?.();
            } else {
                setI(n);
            }
        }, letterMs);
        return () => clearInterval(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [full, letterMs]);

    const cur = chars[i] || "";
    const file = byLetter[cur];
    const src = file ? `/signs/alphabet/${file}` : null;

    return (
        <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 22, marginBottom: 8 }}>Fingerspelling</div>

            <div style={{ minHeight: 260, display: "grid", placeItems: "center" }}>
                {src && isVideo(file) ? (
                    <video
                        key={`${full}-${i}`}
                        src={src}
                        autoPlay
                        muted
                        playsInline
                        onLoadedData={(e) => {
                            e.currentTarget.playbackRate = 2.5; // keeps long words quick
                        }}
                        style={{ width: 340, maxWidth: "100%", borderRadius: 12, background: "#000" }}
                    />
                ) : src ? (
                    <img src={src} alt={cur} style={{ width: 340, maxWidth: "100%", borderRadius: 12 }} />
                ) : (
                    <div style={{ fontSize: 160, fontWeight: 800, lineHeight: 1 }}>
                        {cur.toUpperCase()}
                    </div>
                )}
            </div>

            <div style={{ fontSize: 56, fontWeight: 800, margin: "8px 0" }}>{cur.toUpperCase()}</div>

            <div style={{ display: "flex", gap: 10, justifyContent: "center", letterSpacing: 6, fontSize: 30 }}>
                {chars.map((c, k) => (
                    <span key={k} style={{ color: k === i ? "#fbbf24" : "#6b7280", fontWeight: k === i ? 800 : 400 }}>
                        {c.toUpperCase()}
                    </span>
                ))}
            </div>

            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 10 }}>{full}</div>
        </div>
    );
}