import { useState } from "react";
import useSpeech from "../hooks/useSpeech";
import { beep } from "../utils/beep";
import "./Doubt.css";

export default function DoubtBox({ onSend, lang = "en-IN" }) {
    const [text, setText] = useState("");
    const [ok, setOk] = useState(false);

    // spoken words are added to the box so the student can check them before sending
    const mic = useSpeech({
        onFinal: (t) => setText((prev) => (prev ? prev + " " : "") + t.trim()),
        lang,
    });

    const toggleMic = () => {
        beep(660, 140); // beep when the mic starts or stops
        if (mic.listening) mic.stop();
        else mic.start();
    };

    const submit = (e) => {
        e?.preventDefault();
        const q = text.trim();
        if (!q) return;
        if (mic.listening) mic.stop();
        onSend(q);
        beep(880, 120);
        setTimeout(() => beep(1175, 160), 150); // "sent" beep
        setText("");
        setOk(true);
        setTimeout(() => setOk(false), 3000);
    };

    return (
        <form className="doubt-box" onSubmit={submit}>
            <h3>🙋 Ask your teacher</h3>
            <p className="doubt-hint">Type your question, or tap the mic and speak it.</p>

            <div className="doubt-row">
                <textarea
                    className="doubt-text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) submit(e);
                    }}
                    placeholder="e.g. Can you explain photosynthesis again?"
                />
                {mic.supported && (
                    <button
                        type="button"
                        className={`doubt-mic ${mic.listening ? "on" : ""}`}
                        onClick={toggleMic}
                        aria-label={mic.listening ? "Stop microphone" : "Start microphone"}
                    >
                        <span>{mic.listening ? "⏹️" : "🎤"}</span>
                        <small>{mic.listening ? "Stop" : "Speak"}</small>
                    </button>
                )}
            </div>

            {mic.listening && (
                <div className="doubt-meter">
                    <div style={{ width: `${Math.round((mic.level || 0) * 100)}%` }} />
                </div>
            )}
            {mic.interim && <p className="doubt-interim">{mic.interim}</p>}
            {mic.error && <p className="doubt-err">{mic.error}</p>}
            {!mic.supported && (
                <p className="doubt-hint">Voice isn’t supported in this browser. Please type instead (Chrome works best).</p>
            )}

            <div className="doubt-actions">
                <button className="doubt-send" disabled={!text.trim()}>
                    Send to teacher
                </button>
                {ok && <span className="doubt-ok">Sent to your teacher ✓</span>}
            </div>
        </form>
    );
}