import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { socket } from "../socket";
import useSpeech from "../hooks/useSpeech";
import MicButton from "../components/MicButton";
import AlertPanel from "../components/AlertPanel";
import AlphabetChart from "../components/AlphabetChart";
import { demoLesson } from "../data/demoLesson";
import { useAuth } from "../context/AuthContext";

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
        <div
            style={{
                width: "100%",
                height: 14,
                background: "#e2e8f0",
                borderRadius: 8,
                overflow: "hidden",
                margin: "14px 0 8px",
                opacity: active ? 1 : 0.5,
            }}
        >
            <div
                style={{
                    width: `${Math.round(level * 100)}%`,
                    height: "100%",
                    background: level > 0.6 ? "#f59e0b" : "#22c55e",
                    transition: "width 80ms",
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
    const [lang, setLang] = useState("en-IN");

    const send = useCallback(
        (text) => {
            if (!text.trim()) return;
            socket.emit("sentence", { room, text: text.trim() });
            setSent((prev) => [text.trim(), ...prev]);
        },
        [room]
    );

    const mic = useSpeech({ onFinal: send, lang });

    useEffect(() => {
        const join = () => socket.emit("join", { room, role: "teacher", name: user.name });
        const onAlert = (a) => setAlerts((prev) => [a, ...prev]);
        join();
        socket.on("connect", join); // re-join if the server restarts
        socket.on("alert", onAlert);
        return () => {
            socket.off("connect", join);
            socket.off("alert", onAlert);
        };
    }, [room]);

    return (
        <>
            <header className="topbar">
                <div className="brand">🤟 SignLearn</div>
                <div className="topbar-right">
                    <span className="pill">Room {room}</span>
                    <span className="who">{user.name}</span>
                    <button className="btn-ghost" onClick={logout}>Log out</button>
                </div>
            </header>

            <main className="container">
                <div className="live-grid">
                    {/* LEFT: speaking controls */}
                    <section className="card">
                        <h2>Teach</h2>
                        <p className="muted">Speak, type, or tap a demo sentence. Students see it live.</p>

                        <MicButton
                            supported={mic.supported}
                            listening={mic.listening}
                            onStart={mic.start}
                            onStop={mic.stop}
                        />

                        <MicMeter level={mic.level} active={mic.listening} />
                        <p style={{ fontSize: 18, margin: "4px 0", fontWeight: 700 }}>{statusText(mic)}</p>

                        {mic.error && <div className="alert">{mic.error}</div>}
                        {mic.lastCode && (
                            <small className="muted">Last speech status: {mic.lastCode}</small>
                        )}

                        <p style={{ fontSize: 24, minHeight: 36, color: "#64748b" }}>{mic.interim}</p>

                        <div className="field">
                            <label htmlFor="lang">Speech language</label>
                            <select
                                id="lang"
                                value={lang}
                                onChange={(e) => setLang(e.target.value)}
                                disabled={mic.listening}
                                style={{ font: "inherit", padding: 12, borderRadius: 12, border: "1.5px solid #e2e8f0" }}
                            >
                                <option value="en-IN">English (India)</option>
                                <option value="en-US">English (US)</option>
                            </select>
                        </div>

                        <h3 className="section-title">Type instead</h3>
                        <form
                            style={{ display: "flex", gap: 8 }}
                            onSubmit={(e) => {
                                e.preventDefault();
                                send(typed);
                                setTyped("");
                            }}
                        >
                            <div className="field" style={{ flex: 1, marginTop: 0 }}>
                                <input
                                    value={typed}
                                    onChange={(e) => setTyped(e.target.value)}
                                    placeholder="Type a sentence and press Enter"
                                />
                            </div>
                            <button className="btn-primary">Send</button>
                        </form>

                        <h3 className="section-title">Demo lesson (if the mic fails)</h3>
                        <div style={{ display: "grid", gap: 8 }}>
                            {demoLesson.map((s, i) => (
                                <button key={i} onClick={() => send(s)} style={{ textAlign: "left" }}>
                                    {s}
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* RIGHT: alerts + history */}
                    <div style={{ display: "grid", gap: 24 }}>
                        <section className="card">
                            <h2>
                                Alerts{" "}
                                {alerts.length > 0 && <span className="pill">{alerts.length}</span>}
                            </h2>
                            <AlertPanel alerts={alerts} />
                        </section>

                        <section className="card">
                            <h2>Sent</h2>
                            {sent.length === 0 && <p className="muted">Nothing sent yet.</p>}
                            {sent.map((s, i) => (
                                <p key={i} style={{ borderBottom: "1px solid #e2e8f0", paddingBottom: 8 }}>
                                    {s}
                                </p>
                            ))}
                        </section>
                    </div>
                </div>

                <section className="card" style={{ marginTop: 24 }}>
                    <AlphabetChart />
                </section>
            </main>
        </>
    );
}