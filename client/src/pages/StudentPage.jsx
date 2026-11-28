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
import { useAuth } from "../context/AuthContext";

export default function StudentPage() {
    const [params] = useSearchParams();
    const room = params.get("room") || "SCI8";
    const { user, logout } = useAuth();
    const name = user.name;
    const [tab, setTab] = useState("live");
    const [sentence, setSentence] = useState("");
    const [revise, setRevise] = useState([]);

    const tokens = useMemo(() => textToSign(sentence), [sentence]);
    const keywords = useMemo(() => extractKeywords(tokens), [tokens]);

    const loadRevise = () =>
        getRevise(name)
            .then(setRevise)
            .catch(() => { });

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
        setRevise((prev) => [{ sentence, time }, ...prev]);
        setTimeout(loadRevise, 700);
    };

    return (
        <>
            <header className="topbar">
                <div className="brand">🤟 SignLearn</div>
                <div className="topbar-right">
                    <span className="pill">Room {room}</span>
                    <span className="who">{name}</span>
                    <button className="btn-ghost" onClick={logout}>Log out</button>
                </div>
            </header>

            <main className="container">
                <div className="segmented tabs">
                    <button
                        className={tab === "live" ? "active" : ""}
                        onClick={() => setTab("live")}
                    >
                        Live class
                    </button>
                    <button
                        className={tab === "revise" ? "active" : ""}
                        onClick={() => {
                            setTab("revise");
                            loadRevise();
                        }}
                    >
                        Revise ({revise.length})
                    </button>
                </div>

                {tab === "live" ? (
                    <div className="live-grid">
                        <section className="card">
                            <LiveCaption text={sentence} />
                            <ConfusionButton disabled={!sentence} onClick={missed} />
                            <h3 className="section-title">Key words</h3>
                            <div className="chips">
                                {keywords.map((k) => (
                                    <KeywordCard key={k.word} entry={k} />
                                ))}
                            </div>
                        </section>
                        <section className="card">
                            <SignPlayer tokens={tokens} />
                        </section>
                    </div>
                ) : (
                    <section className="card">
                        <ReviseList items={revise} />
                    </section>
                )}
            </main>
        </>
    );
}