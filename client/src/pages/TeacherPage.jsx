import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { socket } from "../socket";
import useSpeech from "../hooks/useSpeech";
import useLectureRecorder from "../hooks/useLectureRecorder";
import MicButton from "../components/MicButton";
import AlertPanel from "../components/AlertPanel";
import DoubtPanel from "../components/DoubtPanel";
import LectureRecorder from "../components/LectureRecorder";
import AlphabetChart from "../components/AlphabetChart";
import { demoLesson } from "../data/demoLesson";
import { useAuth } from "../context/AuthContext";
import { beep, doubleBeep } from "../utils/beep";
import "./Teacher.css";

function statusText({ status, speaking, level }) {
    if (status === "starting") return "Asking for the microphone... click Allow";
    if (status === "listening") {
        if (speaking) return "Hearing you ✓";
        return level > 0.05 ? "Mic is picking up sound..." : "Listening... speak now";
    }
    return "Mic is off";
}

function MicMeter({ level, active }) {
    return (
        <div className="teach-meter" style={{ opacity: active ? 1 : 0.5 }}>
            <div
                style={{
                    width: `${Math.round(level * 100)}%`,
                    background: level > 0.6 ? "#f59e0b" : "#22c55e",
                }}
            />
        </div>
    );
}

export default function TeacherPage() {
    const [params] = useSearchParams();
    const room = params.get("room") || "SCI8";
    const { user, logout } = useAuth();

    const [sent, setSent] = useState([]);
    const [typed, setTyped] = useState("");
    const [alerts, setAlerts] = useState([]);
    const [doubts, setDoubts] = useState([]);
    const [lang, setLang] = useState("en-IN");

    const rec = useLectureRecorder();
    const { addLine } = rec;

    const send = useCallback(
        (text) => {
            if (!text.trim()) return;
            socket.emit("sentence", { room, text: text.trim() });
            setSent((prev) => [text.trim(), ...prev]);
            addLine(text.trim()); // saved as a caption in the lecture recording
        },
        [room, addLine]
    );

    const mic = useSpeech({ onFinal: send, lang });

    useEffect(() => {
        const join = () => socket.emit("join", { room, role: "teacher", name: user.name });
        const onAlert = (a) => {
            setAlerts((prev) => [a, ...prev]);
            beep(520, 220); // low beep: a student didn't understand
        };
        const onDoubt = (d) => {
            setDoubts((prev) => [{ ...d, id: Date.now() + Math.random() }, ...prev]);
            doubleBeep(); // two rising beeps: a student asked a question
        };
        join();
        socket.on("connect", join); // re-join if the server restarts
        socket.on("alert", onAlert);
        socket.on("doubt", onDoubt);
        return () => {
            socket.off("connect", join);
            socket.off("alert", onAlert);
            socket.off("doubt", onDoubt);
        };
    }, [room]);

    const dismissDoubt = (id) => setDoubts((prev) => prev.filter((d) => d.id !== id));

    return (
        <div className="teach-page">
            <header className="teach-head">
                <h1>Teacher dashboard</h1>
                <div className="teach-head-right">
                    <span className="teach-pill">Room {room}</span>
                    <Link className="teach-logout" to="/lectures" style={{ textDecoration: "none" }}>
                        📚 Lectures
                    </Link>
                    <span className="teach-who">{user.name}</span>
                    <button className="teach-logout" onClick={logout}>Log out</button>
                </div>
            </header>

            <div className="teach-grid">
                {/* LEFT: speaking controls */}
                <section className="teach-card">
                    <h2>🎙️ Teach</h2>
                    <p className="muted">Speak, type, or tap a demo sentence. Students see it live.</p>

                    <MicButton
                        supported={mic.supported}
                        listening={mic.listening}
                        onStart={mic.start}
                        onStop={mic.stop}
                    />

                    <MicMeter level={mic.level} active={mic.listening} />
                    <span className={`teach-status ${mic.speaking ? "on" : ""}`}>
                        {statusText(mic)}
                    </span>

                    {mic.error && <div className="teach-error">{mic.error}</div>}
                    {mic.lastCode && (
                        <div className="muted" style={{ fontSize: 14, marginTop: 8 }}>
                            Last speech status: {mic.lastCode}
                        </div>
                    )}

                    <p className="teach-interim">{mic.interim}</p>

                    <div className="teach-label">Speech language</div>
                    <select
                        className="teach-select"
                        value={lang}
                        onChange={(e) => setLang(e.target.value)}
                        disabled={mic.listening}
                    >
                        <option value="en-IN">English (India)</option>
                        <option value="en-US">English (US)</option>
                    </select>

                    <div className="teach-label">Type instead</div>
                    <form
                        className="teach-row"
                        onSubmit={(e) => {
                            e.preventDefault();
                            send(typed);
                            setTyped("");
                        }}
                    >
                        <input
                            className="teach-input"
                            value={typed}
                            onChange={(e) => setTyped(e.target.value)}
                            placeholder="Type a sentence and press Enter"
                        />
                        <button className="teach-send">Send</button>
                    </form>

                    <div className="teach-label">Demo lesson (if the mic fails)</div>
                    <div className="teach-demo">
                        {demoLesson.map((s, i) => (
                            <button key={i} onClick={() => send(s)}>
                                <span className="play">▶</span>
                                {s}
                            </button>
                        ))}
                    </div>
                </section>

                {/* RIGHT: recording, questions, alerts, history */}
                <div className="teach-stack">
                    <section className="teach-card">
                        <h2>🎥 Record this lesson</h2>
                        <p className="muted">Saved for 6 months. Students can watch it later.</p>
                        <LectureRecorder rec={rec} room={room} />
                    </section>

                    <section className="teach-card">
                        <h2>
                            🙋 Student questions
                            {doubts.length > 0 && <span className="teach-count">{doubts.length}</span>}
                        </h2>
                        <p className="muted">Typed or spoken by students. You hear a beep for each one.</p>
                        <DoubtPanel doubts={doubts} onDismiss={dismissDoubt} />
                    </section>

                    <section className="teach-card">
                        <h2>
                            ⚠️ Alerts
                            {alerts.length > 0 && <span className="teach-count">{alerts.length}</span>}
                        </h2>
                        <p className="muted">Students who tap “Didn’t understand”.</p>
                        <AlertPanel alerts={alerts} />
                    </section>

                    <section className="teach-card">
                        <h2>💬 Sent</h2>
                        {sent.length === 0 && <p className="muted">Nothing sent yet.</p>}
                        {sent.map((s, i) => (
                            <div key={i} className="teach-sent-item">{s}</div>
                        ))}
                    </section>
                </div>
            </div>

            <section className="teach-card" style={{ marginTop: 24 }}>
                <AlphabetChart />
            </section>
        </div>
    );
}