import { useEffect, useRef, useState } from "react";

const LETTER_MS = 700;

export default function FingerSpell({ letters, onDone }) {
  const [k, setK] = useState(0);
  const [failed, setFailed] = useState({});
  const doneRef = useRef(onDone);

  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (k + 1 >= letters.length) doneRef.current?.();
      else setK(k + 1);
    }, LETTER_MS);
    return () => clearTimeout(t);
  }, [k, letters]);

  const L = letters[k];

  return (
    <div style={{ textAlign: "center" }}>
      <p style={{ margin: 0 }}>Fingerspelling</p>
      {failed[L] ? (
        <div style={{ fontSize: 140, fontWeight: 800 }}>{L}</div>
      ) : (
        <img
          src={`/signs/alphabet/${L}.png`}
          alt={L}
          style={{ height: 200 }}
          onError={() => setFailed((f) => ({ ...f, [L]: true }))}
        />
      )}
      <p style={{ fontSize: 28, letterSpacing: 6 }}>
        {letters.map((l, idx) => (
          <span key={idx} style={{ color: idx === k ? "#fde047" : "#6b7280" }}>{l}</span>
        ))}
      </p>
    </div>
  );
}