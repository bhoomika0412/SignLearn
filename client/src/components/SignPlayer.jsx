import { useEffect, useState } from "react";
import FingerSpell from "./FingerSpell";

const PLACEHOLDER_MS = 1200;

export default function SignPlayer({ tokens }) {
  const [i, setI] = useState(0);
  const [clipFailed, setClipFailed] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  // restart whenever a new sentence arrives
  useEffect(() => {
    setI(0);
    setClipFailed(false);
    setImgFailed(false);
  }, [tokens]);

  const token = tokens[i];

  const next = () => {
    setClipFailed(false);
    setImgFailed(false);
    setI((p) => p + 1);
  };

  // signs without a working clip show an image or the word, then move on
  useEffect(() => {
    if (!token || token.type !== "sign") return;
    if (token.entry.clip && !clipFailed) return;
    const t = setTimeout(next, PLACEHOLDER_MS);
    return () => clearTimeout(t);
  }, [i, token, clipFailed]);

  const box = {
    background: "#111827",
    color: "white",
    borderRadius: 12,
    padding: 24,
    minHeight: 320,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  };

  if (tokens.length === 0) {
    return <div style={box}>Sign panel</div>;
  }

  if (!token) {
    return (
      <div style={box}>
        <p style={{ fontSize: 24 }}>✓ Done</p>
        <button onClick={() => setI(0)} style={{ fontSize: 20, padding: "8px 20px" }}>
          ↻ Replay
        </button>
      </div>
    );
  }

  return (
    <div>
      <div style={box}>
        {token.type === "spell" ? (
          <FingerSpell key={i} letters={token.letters} onDone={next} />
        ) : token.entry.clip && !clipFailed ? (
          <video
            key={i}
            src={`/signs/clips/${token.entry.clip}`}
            autoPlay
            muted
            playsInline
            style={{ maxHeight: 260, maxWidth: "100%" }}
            onEnded={next}
            onError={() => setClipFailed(true)}
          />
        ) : (
          <div style={{ textAlign: "center" }}>
            {token.entry.image && !imgFailed ? (
              <img
                src={`/signs/images/${token.entry.image}`}
                alt={token.word}
                style={{ height: 200 }}
                onError={() => setImgFailed(true)}
              />
            ) : (
              <div style={{ fontSize: 80 }}>🤟</div>
            )}
          </div>
        )}
        <p style={{ fontSize: 32, fontWeight: 700, marginTop: 12 }}>{token.word}</p>
      </div>

      <p style={{ fontSize: 22, marginTop: 12 }}>
        {tokens.map((t, idx) => (
          <span
            key={idx}
            style={{
              marginRight: 10,
              padding: "2px 8px",
              borderRadius: 6,
              background: idx === i ? "#fde047" : "transparent",
              color: idx === i ? "#111827" : "inherit",
            }}
          >
            {t.word}
          </span>
        ))}
      </p>
    </div>
  );
}