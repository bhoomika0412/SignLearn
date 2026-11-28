import { useMemo } from "react";
import KeywordCard from "./KeywordCard";
import { textToSign, extractKeywords } from "../utils/textToSign";

function Item({ row }) {
    const keywords = useMemo(() => extractKeywords(textToSign(row.sentence)), [row.sentence]);
    return (
        <div
            style={{
                border: "3px solid #f59e0b",
                background: "#fffbeb",
                color: "#111827",
                borderRadius: 12,
                padding: 16,
                marginBottom: 16,
            }}
        >
            <p style={{ fontSize: 28, fontWeight: 700, margin: 0 }}>{row.sentence}</p>
            <small>Missed at {row.time}</small>
            {keywords.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 12 }}>
                    {keywords.map((k) => (
                        <KeywordCard key={k.word} entry={k} />
                    ))}
                </div>
            )}
        </div>
    );
}

export default function ReviseList({ items }) {
    if (items.length === 0) {
        return <p style={{ fontSize: 22 }}>Nothing to revise yet. Sentences you miss are saved here.</p>;
    }
    return (
        <div>
            {items.map((row, i) => (
                <Item key={row._id || i} row={row} />
            ))}
        </div>
    );
}