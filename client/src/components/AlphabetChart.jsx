import { useState } from "react";
import { alphabetFiles } from "../data/clips";

const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");

const byLetter = Object.fromEntries(
  alphabetFiles.map((f) => [
    f.replace(/\.[^.]+$/, "").replace(/^letter_/i, "").toLowerCase(),
    f,
  ])
);

const isVideo = (f) => /\.(webm|mp4)$/i.test(f);

export default function AlphabetChart({ highlight = "" }) {
  const [active, setActive] = useState(null);
  const marked = new Set(highlight.toLowerCase().split(""));

  return (
    <div>
      <h3 style={{ margin: "0 0 10px" }}>Sign Language Alphabet</h3>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))",
          gap: 12,
        }}
      >
        {LETTERS.map((l) => {
          const file = byLetter[l];
          const src = file ? `/signs/alphabet/${file}` : null;
          const on = active === l;
          const lit = marked.has(l);
          return (
            <div
              key={l}
              onClick={() => setActive(on ? null : l)}
              style={{
                background: "#1f2937",
                borderRadius: 10,
                overflow: "hidden",
                textAlign: "center",
                cursor: "pointer",
                outline: lit ? "3px solid #fbbf24" : "none",
              }}
            >
              {src && isVideo(file) ? (
                <video
                  src={`${src}#t=1.5`}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  ref={(el) => {
                    if (!el) return;
                    if (on) el.play().catch(() => { });
                    else el.pause();
                  }}
                  style={{ width: "100%", display: "block", background: "#000" }}
                />
              ) : src ? (
                <img src={src} alt={l} style={{ width: "100%", display: "block" }} />
              ) : (
                <div style={{ height: 90, display: "grid", placeItems: "center", color: "#6b7280" }}>
                  no sign yet
                </div>
              )}
              <div style={{ fontSize: 26, fontWeight: 700, padding: "6px 0" }}>
                {l.toUpperCase()}
              </div>
            </div>
          );
        })}
      </div>
      <p style={{ color: "#9ca3af", marginTop: 8 }}>Tap a letter to play its sign.</p>
    </div>
  );
}
