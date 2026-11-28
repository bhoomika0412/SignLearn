import { useState } from "react";

export default function KeywordCard({ entry }) {
    const [imgFailed, setImgFailed] = useState(false);
    return (
        <div
            style={{
                border: "3px solid #16a34a",
                borderRadius: 12,
                padding: 12,
                width: 180,
                textAlign: "center",
                background: "white",
                color: "#111827",
            }}
        >
            {entry.image && !imgFailed ? (
                <img
                    src={`/signs/images/${entry.image}`}
                    alt={entry.word}
                    style={{ height: 90 }}
                    onError={() => setImgFailed(true)}
                />
            ) : (
                <div style={{ fontSize: 56 }}>📘</div>
            )}
            <h3 style={{ margin: "8px 0 4px", fontSize: 24, textTransform: "capitalize" }}>{entry.word}</h3>
            <p style={{ margin: 0, fontSize: 16 }}>{entry.meaning}</p>
        </div>
    );
}