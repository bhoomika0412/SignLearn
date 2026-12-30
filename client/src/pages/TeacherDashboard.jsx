import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { socket } from "../socket";
import useSpeech from "../hooks/useSpeech";
import useLectureRecorder from "../hooks/useLectureRecorder";
import { uploadLecture } from "../utils/lectures";
import { demoLesson } from "../data/demoLesson";
import { useAuth } from "../context/AuthContext";
import { beep, doubleBeep } from "../utils/beep";

const card = "bg-surface-container-lowest rounded-xl p-gutter-lg border border-outline-variant shadow-sm flex flex-col gap-gutter-md";
const field = "w-full px-4 py-3 rounded-md border border-outline-variant bg-surface-container-lowest text-body-md";
const solid = "px-gutter-lg py-3 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container disabled:opacity-50";
const plain = "px-4 py-2 rounded-md border border-outline-variant text-primary font-label text-label-lg hover:bg-primary-soft";

const Icon = ({ name }) => (
    <span className="material-symbols-outlined" aria-hidden="true">{name}</span>
);

const clock = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function TeacherDashboard() {
    const [params] = useSearchParams();
    const room = params.get("room") || "SCI8";
    const { user, logout } = useAuth();

    const [typed, setTyped] = useState("");
    const [lang, setLang] = useState("en-IN");
    const [current, setCurrent] = useState("");
    const [alerts, setAlerts] = useState([]);
    const [doubts, setDoubts] = useState([]);
    const [students, setStudents] = useState(0);
    const [online, setOnline] = useState(socket.connected);

    // lesson recording
    const rec = useLectureRecorder();
    const { addLine } = rec;
    const [title, setTitle] = useState("");
    const [source, setSource] = useState("camera");
    const [progress, setProgress] = useState(null);
    const [pending, setPending] = useState(null);
    const [saveMsg, setSaveMsg] = useState("");

    const send = useCallback(
        (text) => {
            const sentence = text.trim();
            if (!sentence) return;
            socket.emit("sentence", { room, text: sentence });
            setCurrent(sentence);
            addLine(sentence);
        },
        [room, addLine]
    );

    const mic = useSpeech({ onFinal: send, lang });

    useEffect(() => {
        const join = () => {
            setOnline(true);
            socket.emit("join", { room, role: "teacher", name: user.name });
        };
        const offline = () => setOnline(false);
        const onPresence = (d) => setStudents(d.students);
        const onAlert = (a) => {
            setAlerts((prev) => [{ ...a, id: Date.now() + Math.random() }, ...prev]);
            beep(520, 220);
        };
        const onDoubt = (d) => {
            setDoubts((prev) => [{ ...d, id: Date.now() + Math.random() }, ...prev]);
            doubleBeep();
        };
        socket.on("connect", join);
        socket.on("disconnect", offline);
        socket.on("presence", onPresence);
        socket.on("alert", onAlert);
        socket.on("doubt", onDoubt);
        if (socket.connected) join();
        return () => {
            socket.off("connect", join);
            socket.off("disconnect", offline);
            socket.off("presence", onPresence);
            socket.off("alert", onAlert);
            socket.off("doubt", onDoubt);
        };
    }, [room, user.name]);

    const save = async (out) => {
        setSaveMsg("");
        try {
            setProgress(0);
            await uploadLecture(
                { ...out, room, title: title.trim() || `Lesson ${new Date().toLocaleDateString()}` },
                setProgress
            );
            setPending(null);
            setTitle("");
            setSaveMsg("Saved. Find it under Lectures.");
        } catch (e) {
            setPending(out);
            setSaveMsg(e.response?.data?.error || "Upload failed. Your recording is kept, so try again.");
        } finally {
            setProgress(null);
        }
    };

    const finishRecording = async () => {
        const out = await rec.stop();
        if (out) save(out);
    };

    return (
        <div className="bg-surface text-on-surface font-body min-h-screen">
            <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant">
                <div className="max-w-[1200px] mx-auto px-gutter-md py-3 flex flex-wrap items-center justify-between gap-gutter-md">
                    <div className="flex items-center gap-gutter-md">
                        <Link to="/" className="flex items-center gap-gutter-sm shrink-0">
                            <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-primary text-on-primary">
                                <Icon name="sign_language" />
                            </span>
                            <span className="font-headline text-headline-sm">SignLearn</span>
                        </Link>
                        <span className="px-3 py-1 rounded-full bg-primary-soft text-on-primary-soft font-label text-label-sm">
                            Room {room} · Live Class
                        </span>
                    </div>
                    <div className="flex items-center gap-gutter-sm">
                        <Link to="/lectures" className={plain}>Lectures</Link>
                        <Link to="/record" className={plain}>Record</Link>
                        <button
                            type="button"
                            className={plain}
                            onClick={() => {
                                logout();
                                window.location.href = "/login?role=teacher";
                            }}
                        >
                            Logout
                        </button>
                        <span title={user.name} className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary text-on-primary font-headline text-title-lg">
                            {user.name[0].toUpperCase()}
                        </span>
                    </div>
                </div>
            </header>

            <main className="max-w-[1200px] mx-auto px-gutter-md py-gutter-xl flex flex-col gap-gutter-lg">
                <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                    <div>
                        <h1 className="font-headline text-headline-lg">Teacher Classroom Studio</h1>
                        <p className="text-body-lg text-on-surface-variant">
                            Speak or type sentences. Students see them instantly.
                        </p>
                    </div>
                    <span className="px-4 py-2 rounded-full bg-success-container text-on-success-container font-label text-label-lg">
                        {online ? `${students} students connected` : "Not connected to server"}
                    </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
                    <section className={`lg:col-span-7 ${card}`}>
                        <div className="flex flex-wrap items-center gap-gutter-md p-gutter-md rounded-lg bg-surface-container-low">
                            <button
                                type="button"
                                className={`inline-flex items-center gap-2 ${mic.listening ? "px-gutter-lg py-3 rounded-md bg-red-700 text-white font-label text-label-lg" : solid}`}
                                onClick={mic.listening ? mic.stop : mic.start}
                                disabled={!mic.supported}
                            >
                                <Icon name={mic.listening ? "stop" : "mic"} />
                                {mic.listening ? "Stop Mic" : "Start Live Mic"}
                            </button>
                            <div className="flex-1">
                                <p className="font-label text-label-lg">
                                    {!mic.supported ? "Use Chrome or Edge for the mic" : mic.listening ? "Listening..." : "Mic ready"}
                                </p>
                                <div className="h-1.5 mt-1 rounded-full bg-outline-variant overflow-hidden">
                                    <div className="h-full bg-success" style={{ width: `${Math.round(mic.level * 100)}%` }} />
                                </div>
                            </div>
                            <select value={lang} onChange={(e) => setLang(e.target.value)} disabled={mic.listening} className="px-3 py-2 rounded-md border border-outline-variant">
                                <option value="en-IN">English (India)</option>
                                <option value="en-US">English (US)</option>
                            </select>
                        </div>

                        {mic.interim && <p className="text-on-surface-variant italic">{mic.interim}</p>}
                        {mic.error && <p role="alert" className="text-red-700">{mic.error}</p>}

                        <label htmlFor="typed" className="font-label text-label-sm">TYPE INSTEAD</label>
                        <form
                            className="flex gap-gutter-sm"
                            onSubmit={(e) => {
                                e.preventDefault();
                                send(typed);
                                setTyped("");
                            }}
                        >
                            <input id="typed" className={field} value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Type a sentence for students and press Send..." />
                            <button className={solid}>Send</button>
                        </form>

                        <h2 className="font-headline text-title-lg">Demo Lesson (if the mic fails)</h2>
                        {demoLesson.map((s) => (
                            <button key={s} type="button" onClick={() => send(s)} className="flex items-center gap-gutter-md text-left p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant hover:bg-primary-soft">
                                <Icon name="play_circle" />
                                {s}
                            </button>
                        ))}

                        <div className="p-gutter-md rounded-lg bg-surface-container-low">
                            <p className="font-label text-label-sm text-primary">CURRENTLY ON STUDENT SCREENS</p>
                            <p className="text-body-lg">{current || "Nothing sent yet."}</p>
                        </div>
                    </section>

                    <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
                        <section className={card}>
                            <h2 className="font-headline text-headline-sm">Record this lesson</h2>
                            <p className="text-on-surface-variant">Saved for 6 months. Students can watch it later.</p>
                            {!rec.recording && progress === null && (
                                <>
                                    <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Lesson title (e.g. Photosynthesis, Class 8)" />
                                    <div className="flex flex-wrap gap-gutter-sm">
                                        <select className="flex-1 px-3 py-2 rounded-md border border-outline-variant" value={source} onChange={(e) => setSource(e.target.value)}>
                                            <option value="camera">Camera + microphone</option>
                                            <option value="screen">Screen + microphone</option>
                                        </select>
                                        <button type="button" className={solid} onClick={() => { setSaveMsg(""); rec.start(source); }}>
                                            Start recording
                                        </button>
                                    </div>
                                </>
                            )}
                            {rec.recording && (
                                <div className="flex items-center justify-between">
                                    <span className="text-red-700 font-label">● Recording {clock(rec.seconds)}</span>
                                    <button type="button" className={solid} onClick={finishRecording}>Stop &amp; save</button>
                                </div>
                            )}
                            {progress !== null && <p>Saving lecture... {progress}%</p>}
                            {rec.error && <p className="text-red-700">{rec.error}</p>}
                            {saveMsg && <p>{saveMsg}</p>}
                            {pending && progress === null && (
                                <button type="button" className={plain} onClick={() => save(pending)}>Retry upload</button>
                            )}
                        </section>

                        <section className={card}>
                            <h2 className="font-headline text-headline-sm">Student Alerts ({alerts.length})</h2>
                            {alerts.length === 0 && <p className="text-on-surface-variant">No alerts yet.</p>}
                            {alerts.map((a) => (
                                <div key={a.id} className="p-gutter-md rounded-lg bg-warning-container text-on-warning-container flex flex-col gap-gutter-sm">
                                    <p className="font-label text-label-lg">{a.student || "A student"} tapped “Didn't understand”</p>
                                    <p>“{a.sentence}”</p>
                                    <div className="flex gap-gutter-sm">
                                        <button type="button" className={`${plain} bg-white`} onClick={() => send(a.sentence)}>Repeat Sentence</button>
                                        <button type="button" className={`${plain} bg-white`} onClick={() => setAlerts((p) => p.filter((x) => x.id !== a.id))}>Done</button>
                                    </div>
                                </div>
                            ))}
                        </section>

                        <section className={card}>
                            <h2 className="font-headline text-headline-sm">Student Questions ({doubts.length})</h2>
                            {doubts.length === 0 && <p className="text-on-surface-variant">No questions yet.</p>}
                            {doubts.map((d) => (
                                <div key={d.id} className="p-gutter-md rounded-lg bg-surface-container-low">
                                    <p className="font-label text-label-lg text-primary">{d.student} · {d.time}</p>
                                    <p>{d.text}</p>
                                    <button type="button" className={`${plain} mt-2`} onClick={() => setDoubts((p) => p.filter((x) => x.id !== d.id))}>Answered</button>
                                </div>
                            ))}
                        </section>
                    </div>
                </div>
            </main>
        </div>
    );
}