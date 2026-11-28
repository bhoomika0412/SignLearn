import { useEffect, useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { socket } from "../socket";
import LiveCaption from "../components/LiveCaption";
import ConfusionButton from "../components/ConfusionButton";
import DoubtBox from "../components/DoubtBox";
import SignPlayer from "../components/SignPlayer";
import KeywordCard from "../components/KeywordCard";
import ReviseList from "../components/ReviseList";
import { textToSign, extractKeywords } from "../utils/textToSign";
import { getRevise } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import "./Student.css";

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

    const askDoubt = (text) => socket.emit("doubt", { text });

    return (
        <div className="stu-page">
            <header className="stu-head">
                <h1>Hi, {name} 👋</h1>
                <div className="stu-head-right">
                    <span className="stu-pill">Room {room}</span>
                    <Link className="stu-logout" to="/lectures" style={{ textDecoration: "none" }}>
                        📚 Lectures
                    </Link>
                    <button className="stu-logout" onClick={logout}>Log out</button>
                </div>
            </header>

            <div className="stu-tabs">
                <button className={tab === "live" ? "on" : ""} onClick={() => setTab("live")}>
                    Live class
                </button>
                <button
                    className={tab === "revise" ? "on" : ""}
                    onClick={() => {
                        setTab("revise");
                        loadRevise();
                    }}
                >
                    Revise
                    <span className="stu-badge">{revise.length}</span>
                </button>
            </div>

            {tab === "live" ? (
                <div className="stu-grid">
                    <section className="stu-card">
                        <LiveCaption text={sentence} />
                        <ConfusionButton disabled={!sentence} onClick={missed} />

                        <DoubtBox onSend={askDoubt} />

                        <h3 className="stu-label">Key words</h3>
                        {keywords.length === 0 ? (
                            <p className="stu-empty">Key words from the lesson will appear here.</p>
                        ) : (
                            <div className="stu-keys">
                                {keywords.map((k) => (
                                    <KeywordCard key={k.word} entry={k} />
                                ))}
                            </div>
                        )}
                    </section>

                    <aside className="stu-side">
                        <SignPlayer tokens={tokens} />
                    </aside>
                </div>
            ) : (
                <section className="stu-card">
                    <ReviseList items={revise} />
                </section>
            )}
        </div>
    );
}