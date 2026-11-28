import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { socket } from "../socket";
import LiveCaption from "../components/LiveCaption";
import ConfusionButton from "../components/ConfusionButton";
import SignPlayer from "../components/SignPlayer";
import KeywordCard from "../components/KeywordCard";
import ReviseList from "../components/ReviseList";
import { textToSign, extractKeywords } from "../utils/textToSign";
import { getRevise } from "../utils/api";

const tabStyle = (active) => ({
    fontSize: 22,
    padding: "10px 24px",
    borderRadius: 999,
    border: "none",
    marginRight: 8,
    cursor: "pointer",
    background: active ? "#111827" : "#e5e7eb",
    color: active ? "#fde047" : "#111827",
});

export default function StudentPage() {
    const [params] = useSearchParams();
    const room = params.get("room") || "SCI8";
    const name = params.get("name") || "Arjun";

    const [tab, setTab] = useState("live");
    const [sentence, setSentence] = useState("");
    const [revise, setRevise] = useState([]);

    const tokens = useMemo(() => textToSign(sentence), [sentence]);
    const keywords = useMemo(() => extractKeywords(tokens), [tokens]);

    const loadRevise = () =>
        getRevise(name)
            .then(setRevise)
            .catch(() => { }); // never break the page if the server is slow

    useEffect(() => {
        const join = () => socket.emit("join", { room, role: "student", name });
        const onSentence = (d) => setSentence(d.text);
        join();
        socket.on("connect", join);
        socket.on("sentence", onSentence);
        loadRevise();
        return () => {
            socket.off("connect", join);
            socket.off("sentence", onSentence);
        };
    }, [room, name]);

    const missed = () => {
        const time = new Date().toLocaleTimeString();
        socket.emit("confusion", { room, student: name, sentence, time });
        // show it immediately, then confirm from the server
        setRevise((prev) => [{ sentence, time }, ...prev]);
        setTimeout(loadRevise, 700);
    };

    return (
        <div style={{ padding: 24, maxWidth: 1200, margin: "0 auto" }}>
            <h1>Student · Room {room}</h1>

            <div style={{ marginBottom: 16 }}>
                <button style={tabStyle(tab === "live")} onClick={() => setTab("live")}>
                    Live class
                </button>
                <button
                    style={tabStyle(tab === "revise")}
                    onClick={() => {
                        setTab("revise");
                        loadRevise();
                    }}
                >
                    Revise ({revise.length})
                </button>
            </div>

            {tab === "live" ? (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
                    <div>
                        <LiveCaption text={sentence} />
                        <ConfusionButton disabled={!sentence} onClick={missed} />
                        <h3>Key words</h3>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                            {keywords.map((k) => (
                                <KeywordCard key={k.word} entry={k} />
                            ))}
                        </div>
                    </div>
                    <SignPlayer tokens={tokens} />
                </div>
            ) : (
                <ReviseList items={revise} />
            )}
        </div>
    );
}