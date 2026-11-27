import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { socket } from "../socket";
import useSpeech from "../hooks/useSpeech";
import MicButton from "../components/MicButton";
import AlertPanel from "../components/AlertPanel";
import { demoLesson } from "../data/demoLesson";

export default function TeacherPage() {
    const [params] = useSearchParams();
    const room = params.get("room") || "SCI8";

    const [sent, setSent] = useState([]);
    const [typed, setTyped] = useState("");
    const [alerts, setAlerts] = useState([]);

    const send = useCallback(
        (text) => {
            if (!text.trim()) return;
            socket.emit("sentence", { room, text: text.trim() });
            setSent((prev) => [text.trim(), ...prev]);
        },
        [room]
    );

    const { supported, listening, interim, error, start, stop } = useSpeech({
        onFinal: send,
    });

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

            <MicButton supported={supported} listening={listening} onStart={start} onStop={stop} />
            {error && <p style={{ color: "#dc2626" }}>{error}</p>}

            <p style={{ fontSize: 28, minHeight: 40, color: "#6b7280" }}>
                {interim || (listening ? "Listening..." : "")}
            </p>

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
                <button key={i} onClick={() => send(s)} style={{ display: "block", margin: "6px 0", padding: 8 }}>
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