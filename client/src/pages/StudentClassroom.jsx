import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { socket } from "../socket";
import useSpeech from "../hooks/useSpeech";
import SignPlayer from "../components/SignPlayer";
import { textToSign, extractKeywords } from "../utils/textToSign";
import { getRevise } from "../utils/api";
import { useAuth } from "../context/AuthContext";

const card = "bg-surface-container-lowest rounded-xl p-gutter-lg border border-outline-variant shadow-sm flex flex-col gap-gutter-md";
const solid = "px-gutter-lg py-3 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container disabled:opacity-50";
const plain = "px-4 py-2 rounded-md border border-outline-variant text-primary font-label text-label-lg hover:bg-primary-soft";

const Icon = ({ name }) => (
    <span className="material-symbols-outlined" aria-hidden="true">{name}</span>
);

export default function StudentClassroom() {
    const [params] = useSearchParams();
    const room = params.get("room") || "SCI8";
    const { user, logout } = useAuth();
    const name = user.name;

    const [tab, setTab] = useState("live");
    const [sentence, setSentence] = useState("");
    const [revise, setRevise] = useState([]);
    const [question, setQuestion] = useState("");
    const [notice, setNotice] = useState("");
    const [online, setOnline] = useState(socket.connected);
    const [isSignFullscreen, setIsSignFullscreen] = useState(false);

    const signStageRef = useRef(null);

    const tokens = useMemo(() => textToSign(sentence), [sentence]);
    const keywords = useMemo(() => extractKeywords(tokens), [tokens]);

    // spoken words go into the box, so the student can check them before sending
    const mic = useSpeech({
        onFinal: (t) => setQuestion((q) => (q ? q + " " : "") + t),
    });

    const loadRevise = useCallback(
        () => getRevise(name).then(setRevise).catch(() => { }),
        [name]
    );

    useEffect(() => {
        const join = () => {
            setOnline(true);
            socket.emit("join", { room, role: "student", name });
        };
        const offline = () => setOnline(false);
        const onSentence = (d) => setSentence(d.text);
        socket.on("connect", join);
        socket.on("disconnect", offline);
        socket.on("sentence", onSentence);
        if (socket.connected) join();
        loadRevise();
        return () => {
            socket.off("connect", join);
            socket.off("disconnect", offline);
            socket.off("sentence", onSentence);
        };
    }, [room, name, loadRevise]);

    useEffect(() => {
        const onFsChange = () => {
            setIsSignFullscreen(document.fullscreenElement === signStageRef.current);
        };
        document.addEventListener("fullscreenchange", onFsChange);
        return () => document.removeEventListener("fullscreenchange", onFsChange);
    }, []);

    const toggleSignFullscreen = async () => {
        if (!signStageRef.current) return;
        if (document.fullscreenElement === signStageRef.current) {
            await document.exitFullscreen();
        } else {
            await signStageRef.current.requestFullscreen();
        }
    };

    const flash = (text) => {
        setNotice(text);
        setTimeout(() => setNotice(""), 3000);
    };

    const missed = () => {
        const time = new Date().toLocaleTimeString();
        socket.emit("confusion", { room, student: name, sentence, time });
        setRevise((prev) => [{ sentence, time }, ...prev]);
        flash("Teacher alerted. Saved to Revise.");
    };

    const ask = (e) => {
        e.preventDefault();
        const text = question.trim();
        if (!text) return;
        if (mic.listening) mic.stop();
        socket.emit("doubt", { room, text });
        setQuestion("");
        flash("Question sent to your teacher.");
    };

    const tabClass = (id) =>
        `px-4 py-2 rounded-md font-label text-label-lg ${tab === id ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant"}`;

    return (
        <div className="bg-surface text-on-surface font-body min-h-screen">
            <style>{`
                .sl-student-sign-wrap button {
                    display: none !important;
                }
                .sl-student-fs .sl-student-sign-wrap > div {
                    background: transparent !important;
                    border: none !important;
                    box-shadow: none !important;
                    padding: 0 !important;
                    gap: 6px !important;
                    width: 100%;
                }
                .sl-student-fs .sl-student-sign-wrap video,
                .sl-student-fs .sl-student-sign-wrap img {
                    max-height: 28vh !important;
                    width: auto !important;
                    max-width: 100% !important;
                    margin: 4px auto !important;
                    display: block !important;
                    object-fit: contain;
                }
            `}</style>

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
                            Room {room} · Student
                        </span>
                    </div>
                    <div className="flex items-center gap-gutter-sm">
                        <Link to="/lectures" className={plain}>Lectures</Link>
                        <button
                            type="button"
                            className={plain}
                            onClick={() => {
                                logout();
                                window.location.href = "/login?role=student";
                            }}
                        >
                            Logout
                        </button>
                        <span title={name} className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary text-on-primary font-headline text-title-lg">
                            {name[0].toUpperCase()}
                        </span>
                    </div>
                </div>
            </header>

            <main className="max-w-[1200px] mx-auto px-gutter-md py-gutter-xl flex flex-col gap-gutter-lg">
                <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                    <div>
                        <h1 className="font-headline text-headline-lg">Welcome, {name}</h1>
                        <p className="text-body-lg text-on-surface-variant">
                            {online ? "Connected to the class" : "Not connected to server"}
                        </p>
                    </div>
                    <div className="flex gap-1 p-1 rounded-lg bg-surface-container-low border border-outline-variant">
                        <button type="button" className={tabClass("live")} onClick={() => setTab("live")}>
                            Live Class
                        </button>
                        <button type="button" className={tabClass("revise")} onClick={() => { setTab("revise"); loadRevise(); }}>
                            Revise ({revise.length})
                        </button>
                        <Link to="/lectures" className={tabClass("videos")}>Recorded Videos</Link>
                    </div>
                </div>

                {notice && !isSignFullscreen && (
                    <p role="status" className="p-gutter-md rounded-lg bg-success-container text-on-success-container">{notice}</p>
                )}

                {tab === "live" ? (
                    /* Asymmetric 12-Col Layout: 8 Cols Sign & Visual Stage (Primary) + 4 Cols Captions & Ask Teacher */
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
                        {/* Left 8 Cols: Sign & Visual Stage (Fullscreen Target) */}
                        <section
                            ref={signStageRef}
                            className={
                                isSignFullscreen
                                    ? "sl-student-fs h-screen w-screen bg-surface p-6 flex flex-col justify-between gap-4 overflow-hidden"
                                    : "lg:col-span-8 bg-surface-container-lowest rounded-xl p-gutter-lg border border-outline-variant shadow-sm flex flex-col gap-gutter-md"
                            }
                        >
                            {/* Stage Header */}
                            <div className="w-full max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-gutter-sm shrink-0">
                                {isSignFullscreen ? (
                                    <div className="flex items-center gap-gutter-sm">
                                        <span className="px-3 py-1 rounded-full bg-primary-soft text-on-primary-soft font-label text-label-sm">
                                            Room {room} · Live Class
                                        </span>
                                        {notice && (
                                            <span role="status" className="px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                                                {notice}
                                            </span>
                                        )}
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-gutter-sm">
                                        <h2 className="font-label text-label-lg text-primary">SIGN &amp; VISUAL STAGE</h2>
                                        <span className="px-2.5 py-0.5 rounded-full bg-primary-soft text-on-primary-soft font-label text-label-sm">
                                            Primary View
                                        </span>
                                    </div>
                                )}

                                <button
                                    type="button"
                                    onClick={toggleSignFullscreen}
                                    className={
                                        isSignFullscreen
                                            ? "inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-surface-container-lowest text-primary border border-outline-variant shadow-sm font-label text-label-lg hover:bg-primary-soft"
                                            : "inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container"
                                    }
                                >
                                    <Icon name={isSignFullscreen ? "fullscreen_exit" : "fullscreen"} />
                                    <span>{isSignFullscreen ? "Exit full screen" : "Full screen"}</span>
                                </button>
                            </div>

                            {/* Center SignPlayer Stage */}
                            <div
                                className={
                                    isSignFullscreen
                                        ? "flex-1 min-h-0 w-full max-w-[1000px] mx-auto flex items-center justify-center overflow-y-auto"
                                        : "rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md"
                                }
                            >
                                <div className="sl-student-sign-wrap w-full">
                                    <SignPlayer tokens={tokens} />
                                </div>
                            </div>

                            {/* Normal Mode: Keyword Sign Cards */}
                            {!isSignFullscreen && keywords.length > 0 && (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-md">
                                    {keywords.map((k) => (
                                        <article key={k.word} className="p-gutter-md rounded-lg border border-outline-variant text-center bg-surface-container-low">
                                            {k.image && (
                                                <img src={`/signs/images/${k.image}`} alt={k.word} className="w-full h-24 object-contain" />
                                            )}
                                            <h3 className="font-headline text-title-lg capitalize">{k.word}</h3>
                                            <p className="text-body-md text-on-surface-variant">{k.meaning}</p>
                                        </article>
                                    ))}
                                </div>
                            )}

                            {/* Fullscreen Bottom Dock: Didn't Understand + Ask Your Teacher */}
                            {isSignFullscreen && (
                                <footer className="w-full max-w-[1080px] mx-auto bg-surface-container-lowest rounded-xl p-gutter-md border border-outline-variant shadow-sm flex flex-wrap items-center gap-gutter-md shrink-0">
                                    <button
                                        type="button"
                                        disabled={!sentence}
                                        onClick={missed}
                                        className="inline-flex items-center justify-center gap-gutter-sm px-4 py-2.5 rounded-md border border-warning bg-warning-container text-on-warning-container font-label text-label-lg disabled:opacity-50 shrink-0"
                                    >
                                        <Icon name="pan_tool" />
                                        <span>Didn't Understand — Save to Revise</span>
                                    </button>

                                    <form onSubmit={ask} className="flex-1 min-w-[280px] flex items-center gap-gutter-sm">
                                        <input
                                            type="text"
                                            value={question}
                                            onChange={(e) => setQuestion(e.target.value)}
                                            placeholder={mic.interim || "Ask your teacher a question..."}
                                            aria-label="Ask your teacher a question"
                                            className="flex-1 px-4 py-2.5 rounded-md bg-surface-container-low border border-outline-variant text-body-md"
                                        />
                                        {mic.supported && (
                                            <button
                                                type="button"
                                                className={plain}
                                                onClick={mic.listening ? mic.stop : mic.start}
                                            >
                                                {mic.listening ? "Stop mic" : "Speak"}
                                            </button>
                                        )}
                                        <button
                                            type="submit"
                                            disabled={!question.trim()}
                                            className="px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container disabled:opacity-50 shrink-0"
                                        >
                                            Send
                                        </button>
                                    </form>
                                </footer>
                            )}
                        </section>

                        {/* Right 4 Cols: Compact Live Captions + Ask Your Teacher */}
                        <div className="lg:col-span-4 flex flex-col gap-gutter-lg">
                            <section className={card}>
                                <h2 className="font-label text-label-lg text-primary">LIVE CAPTIONS</h2>
                                <p aria-live="polite" className="min-h-[96px] p-gutter-md rounded-lg bg-primary-soft text-on-primary-soft font-headline text-title-lg">
                                    {sentence || "Waiting for the teacher..."}
                                </p>
                                <button
                                    type="button"
                                    disabled={!sentence}
                                    onClick={missed}
                                    className="inline-flex items-center justify-center gap-gutter-sm py-3 px-4 rounded-md border border-warning bg-warning-container text-on-warning-container font-label text-label-lg disabled:opacity-50"
                                >
                                    <Icon name="pan_tool" />
                                    Didn't Understand — Save to Revise
                                </button>
                            </section>

                            <form className={card} onSubmit={ask}>
                                <h2 className="font-headline text-headline-sm">Ask Your Teacher</h2>
                                <textarea
                                    rows={3}
                                    value={question}
                                    onChange={(e) => setQuestion(e.target.value)}
                                    placeholder="Type your question, or tap the mic and speak"
                                    className="w-full px-4 py-3 rounded-md border border-outline-variant"
                                />
                                {mic.interim && <p className="italic text-on-surface-variant">{mic.interim}</p>}
                                {mic.error && <p className="text-red-700">{mic.error}</p>}
                                <div className="flex gap-gutter-sm">
                                    {mic.supported && (
                                        <button type="button" className={plain} onClick={mic.listening ? mic.stop : mic.start}>
                                            {mic.listening ? "Stop mic" : "Speak"}
                                        </button>
                                    )}
                                    <button className={solid} disabled={!question.trim()}>Send to teacher</button>
                                </div>
                            </form>
                        </div>
                    </div>
                ) : (
                    <section className={card}>
                        <h2 className="font-headline text-headline-sm">Sentences to revise</h2>
                        {revise.length === 0 && <p>Nothing to revise yet.</p>}
                        {revise.map((row, i) => (
                            <div key={i} className="p-gutter-md rounded-lg bg-warning-container text-on-warning-container flex flex-wrap items-center justify-between gap-gutter-sm">
                                <div>
                                    <p className="font-label text-label-lg">{row.sentence}</p>
                                    <small>Missed at {row.time}</small>
                                </div>
                                <button type="button" className={`${plain} bg-white`} onClick={() => { setSentence(""); setTimeout(() => setSentence(row.sentence)); setTab("live"); }}>
                                    Show signs again
                                </button>
                            </div>
                        ))}
                    </section>
                )}
            </main>
        </div>
    );
}