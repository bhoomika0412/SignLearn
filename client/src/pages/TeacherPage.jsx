import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { socket } from "../socket";
import useSpeech from "../hooks/useSpeech";
import MicButton from "../components/MicButton";
import AlertPanel from "../components/AlertPanel";
import { demoLesson } from "../data/demoLesson";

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
                width: 280,
                height: 16,
                background: "#374151",
                borderRadius: 8,
                overflow: "hidden",
                margin: "14px 0",
                opacity: active ? 1 : 0.4,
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
        const join = () => socket.emit("join", { room, role: "teacher", name: "Teacher" });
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
        <div style={{ padding: 24, maxWidth: 900, margin: "0 auto" }}>
            <h1>Teacher · Room {room}</h1>

            <MicButton
                supported={mic.supported}
                listening={mic.listening}
                onStart={mic.start}
                onStop={mic.stop}
            />

            <div style={{ margin: "12px 0" }}>
                <label>
                    Speech language:{" "}
                    <select
                        value={lang}
                        onChange={(e) => setLang(e.target.value)}
                        disabled={mic.listening}
                        style={{ fontSize: 16, padding: 4 }}
                    >
                        <option value="en-IN">English (India)</option>
                        <option value="en-US">English (US)</option>
                    </select>
                </label>
            </div>

            <MicMeter level={mic.level} active={mic.listening} />
            <p style={{ fontSize: 20, margin: "4px 0" }}>{statusText(mic)}</p>

            {mic.error && <p style={{ color: "#f87171", fontSize: 18 }}>{mic.error}</p>}
            {mic.lastCode && (
                <small style={{ color: "#9ca3af" }}>Last speech status: {mic.lastCode}</small>
            )}

            <p style={{ fontSize: 28, minHeight: 40, color: "#9ca3af" }}>{mic.interim}</p>

            <h3>Type instead</h3>
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    send(typed);
                    setTyped("");
                }}
            >
                <input
                    value={typed}
                    onChange={(e) => setTyped(e.target.value)}
                    placeholder="Type a sentence and press Enter"
                    style={{ width: "70%", padding: 10, fontSize: 18 }}
                />
                <button style={{ padding: 10, fontSize: 18 }}>Send</button>
            </form>

            <h3>Demo lesson (fallback if the mic fails)</h3>
            {demoLesson.map((s, i) => (
                <button
                    key={i}
                    onClick={() => send(s)}
                    style={{ display: "block", margin: "6px 0", padding: 8 }}
                >
                    {s}
                </button>
            ))}

            <h3>Sent</h3>
            {sent.map((s, i) => (
                <p key={i}>{s}</p>
            ))}

            <AlertPanel alerts={alerts} />
        </div>
    );
}