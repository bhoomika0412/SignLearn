import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { words } from "../data/words";
import { clipFiles, alphabetFiles } from "../data/clips";

// demo words first, then the other keyword words, then everything else
const PRIORITY = [
    "heart", "blood", "body", "pump", "oxygen", "nose", "lung", "breathe",
    "hand", "soap", "germ", "wash", "remove", "brain", "nerve", "pain",
    "water", "fruit", "vegetable", "strong",
];

const have = new Set(
    [...clipFiles, ...alphabetFiles].map((f) => f.replace(/\.[^.]+$/, "").toLowerCase())
);

export default function RecordPage() {
    const list = useMemo(() => {
        const rank = (w) => {
            const i = PRIORITY.indexOf(w.word);
            return i >= 0 ? i : w.isKeyword ? 100 : 200;
        };
        const sorted = [...words].sort((a, b) => rank(a) - rank(b));
        const letters = "abcdefghijklmnopqrstuvwxyz".split("").map((l) => ({
            word: `letter_${l}`,
            meaning: `Fingerspelling letter ${l.toUpperCase()}`,
            image: null,
            isKeyword: false,
        }));
        return [...letters, ...sorted];
    }, []);

    const [idx, setIdx] = useState(0);
    const [saved, setSaved] = useState({});
    const [phase, setPhase] = useState("idle"); // idle | countdown | recording | review
    const [count, setCount] = useState(3);
    const [url, setUrl] = useState(null);
    const [error, setError] = useState("");

    const liveRef = useRef(null);
    const streamRef = useRef(null);
    const recRef = useRef(null);
    const chunksRef = useRef([]);
    const timers = useRef([]);

    const cur = list[idx];
    const isDone = (w) => have.has(w) || saved[w];

    const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
    const clearTimers = () => {
        timers.current.forEach(clearTimeout);
        timers.current = [];
    };

    useEffect(() => {
        navigator.mediaDevices
            .getUserMedia({ video: { width: 1280, height: 720 }, audio: false })
            .then((stream) => {
                streamRef.current = stream;
                if (liveRef.current) liveRef.current.srcObject = stream;
            })
            .catch(() =>
                setError(
                    "Camera blocked or not found. Allow the camera (lock icon in the address bar) and reload."
                )
            );
        return () => {
            clearTimers();
            streamRef.current?.getTracks().forEach((t) => t.stop());
        };
    }, []);

    const discard = () => {
        if (url) URL.revokeObjectURL(url);
        setUrl(null);
        setPhase("idle");
    };

    const stop = () => {
        clearTimers();
        if (recRef.current?.state === "recording") recRef.current.stop();
    };

    const startRec = () => {
        const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
            ? "video/webm;codecs=vp9"
            : "video/webm";
        const rec = new MediaRecorder(streamRef.current, {
            mimeType: mime,
            videoBitsPerSecond: 1_500_000,
        });
        chunksRef.current = [];
        rec.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data);
        rec.onstop = () => {
            const blob = new Blob(chunksRef.current, { type: "video/webm" });
            setUrl(URL.createObjectURL(blob));
            setPhase("review");
        };
        recRef.current = rec;
        rec.start();
        setPhase("recording");
        later(stop, 4000); // auto-stop after 4 seconds
    };

    const begin = () => {
        if (!streamRef.current) return;
        discard();
        setPhase("countdown");
        setCount(3);
        later(() => setCount(2), 1000);
        later(() => setCount(1), 2000);
        later(startRec, 3000);
    };

    const goNext = () => {
        discard();
        for (let i = 1; i <= list.length; i++) {
            const n = (idx + i) % list.length;
            if (!isDone(list[n].word)) {
                setIdx(n);
                return;
            }
        }
    };

    const save = () => {
        const a = document.createElement("a");
        a.href = url;
        a.download = `${cur.word}.webm`;
        a.click();
        setSaved((s) => ({ ...s, [cur.word]: true }));
        goNext();
    };

    const doneCount = list.filter((w) => isDone(w.word)).length;

    return (
        <div className="bg-[#F8F9FF] text-[#0B1C30] min-h-screen flex flex-col font-sans">
            {/* Classroom Top Bar */}
            <header className="sticky top-0 z-30 bg-white border-b border-slate-300">
                <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <Link to="/" className="flex items-center gap-2 shrink-0">
                            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#005C55] text-white">
                                <span
                                    className="material-symbols-outlined text-xl"
                                    style={{ fontVariationSettings: "'FILL' 1" }}
                                    aria-hidden="true"
                                >
                                    sign_language
                                </span>
                            </span>
                            <span className="font-bold text-xl text-[#0B1C30]">SignLearn</span>
                        </Link>
                        <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-[#E7F2FF] text-[#003351] text-xs font-semibold">
                            Sign Recording Studio
                        </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <Link
                            to="/teacher"
                            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EFF4FF] text-[#3E4947] hover:text-[#005C55] border border-slate-300 text-sm font-semibold transition-colors"
                        >
                            <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                arrow_back
                            </span>
                            <span>Back to Studio</span>
                        </Link>
                        <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#CCFBF1] text-[#003733] text-sm font-semibold">
                            <span
                                className="material-symbols-outlined text-lg text-[#005C55]"
                                style={{ fontVariationSettings: "'FILL' 1" }}
                                aria-hidden="true"
                            >
                                videocam
                            </span>
                            <span>Record</span>
                        </span>
                    </div>
                </div>
            </header>

            <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
                {/* Page Title & Progress Summary */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="flex flex-col gap-1">
                        <h1 className="text-3xl font-extrabold text-[#0B1C30]">
                            Record ISL Signs
                        </h1>
                        <p className="text-sm text-[#3E4947]">
                            Capture 4-second sign clips for the classroom library with a quick countdown.
                        </p>
                    </div>

                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#DCFCE7] text-[#14532D] self-start sm:self-auto">
                        <span
                            className="material-symbols-outlined text-lg"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                            aria-hidden="true"
                        >
                            check_circle
                        </span>
                        <span className="text-xs font-semibold tabular-nums">
                            {doneCount} / {list.length} Clips Recorded
                        </span>
                    </div>
                </div>

                {/* 2-Column Studio Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left 4 Cols: Sign Queue Checklist */}
                    <aside
                        aria-label="Sign recording queue"
                        className="lg:col-span-4 bg-white rounded-3xl p-4 sm:p-5 border border-slate-300 shadow-[0_8px_24px_-4px_rgba(11,28,48,0.06)] flex flex-col gap-3"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-lg font-bold text-[#0B1C30]">Sign Queue</h2>
                            <span className="px-2.5 py-1 rounded-full bg-[#EFF4FF] text-[#3E4947] text-xs font-semibold tabular-nums">
                                {doneCount}/{list.length}
                            </span>
                        </div>

                        <ul className="flex flex-col gap-1.5 max-h-[540px] overflow-y-auto pr-1">
                            {list.map((w, i) => {
                                const isActive = i === idx;
                                const done = isDone(w.word);
                                return (
                                    <li key={w.word}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                discard();
                                                setIdx(i);
                                            }}
                                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors ${isActive
                                                    ? "bg-[#CCFBF1] border border-[#005C55] text-[#003733]"
                                                    : "bg-[#EFF4FF] text-[#0B1C30] hover:border-[#005C55] border border-transparent"
                                                }`}
                                        >
                                            <div className="flex items-center gap-2 min-w-0">
                                                <span
                                                    className={`material-symbols-outlined text-lg shrink-0 ${done ? "text-[#15803D]" : "text-[#005C55]"
                                                        }`}
                                                    style={{ fontVariationSettings: "'FILL' 1" }}
                                                    aria-hidden="true"
                                                >
                                                    {done ? "check_circle" : "radio_button_checked"}
                                                </span>
                                                <span className="font-mono text-sm truncate">
                                                    {w.word}
                                                    {w.isKeyword ? " ★" : ""}
                                                </span>
                                            </div>

                                            {isActive && (
                                                <span className="px-2 py-0.5 rounded-full bg-[#005C55] text-white text-xs font-semibold shrink-0">
                                                    Current
                                                </span>
                                            )}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </aside>

                    {/* Right 8 Cols: Webcam Recording Stage */}
                    <section
                        aria-label="Webcam recording stage"
                        className="lg:col-span-8 bg-white rounded-3xl p-4 sm:p-6 border border-slate-300 shadow-[0_8px_24px_-4px_rgba(11,28,48,0.06)] flex flex-col gap-4"
                    >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold text-[#3E4947]">
                                        TARGET SIGN
                                    </span>
                                    <span className="px-3 py-1 rounded-xl bg-[#CCFBF1] text-[#003733] font-mono text-sm font-semibold">
                                        {cur.word}
                                    </span>
                                </div>
                                <p className="text-sm text-[#3E4947] mt-1">{cur.meaning}</p>
                            </div>

                            <span
                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${phase === "recording"
                                        ? "bg-[#FFDAD6] text-[#93000A]"
                                        : "bg-[#DCFCE7] text-[#14532D]"
                                    }`}
                            >
                                <span
                                    className="material-symbols-outlined text-base"
                                    style={{ fontVariationSettings: "'FILL' 1" }}
                                    aria-hidden="true"
                                >
                                    videocam
                                </span>
                                <span>
                                    {phase === "recording"
                                        ? "Recording..."
                                        : phase === "review"
                                            ? "Review Clip"
                                            : "Camera Ready"}
                                </span>
                            </span>
                        </div>

                        {/* ISLRTC Notice */}
                        <div className="px-4 py-2.5 rounded-xl bg-[#FEF3C7] text-[#78350F] text-xs font-semibold flex items-center gap-2">
                            <span className="material-symbols-outlined text-base" aria-hidden="true">
                                info
                            </span>
                            <span>
                                Check this sign in the ISLRTC dictionary or with an ISL user before recording.
                            </span>
                        </div>

                        {error && (
                            <div className="px-4 py-3 rounded-xl bg-[#FFDAD6] text-[#93000A] text-sm font-semibold">
                                {error}
                            </div>
                        )}

                        {/* Video Feed + Optional Reference Image */}
                        <div className="flex flex-col sm:flex-row gap-4 items-start">
                            <div className="relative flex-1 w-full rounded-2xl overflow-hidden border border-slate-300 bg-[#0B1C30]">
                                <video
                                    ref={liveRef}
                                    autoPlay
                                    muted
                                    playsInline
                                    className="w-full aspect-video object-cover"
                                    style={{
                                        transform: "scaleX(-1)",
                                        display: phase === "review" ? "none" : "block",
                                    }}
                                />
                                {phase === "review" && url && (
                                    <video
                                        src={url}
                                        autoPlay
                                        loop
                                        muted
                                        playsInline
                                        className="w-full aspect-video object-cover"
                                    />
                                )}
                                {phase === "countdown" && (
                                    <div className="absolute inset-0 grid place-items-center bg-[#0B1C30]/50 text-white text-8xl font-extrabold tabular-nums">
                                        {count}
                                    </div>
                                )}
                                {phase === "recording" && (
                                    <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#BA1A1A] text-white text-xs font-semibold flex items-center gap-1.5">
                                        <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                                        <span>REC</span>
                                    </div>
                                )}
                            </div>

                            {cur.image && (
                                <div className="w-full sm:w-40 shrink-0 rounded-2xl overflow-hidden border border-slate-300 bg-[#EFF4FF] p-2 flex flex-col gap-1.5">
                                    <img
                                        src={`/signs/images/${cur.image}`}
                                        alt={cur.word}
                                        className="w-full rounded-xl object-cover"
                                    />
                                    <span className="text-[11px] font-semibold text-center text-[#3E4947]">
                                        Reference
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Action Controls */}
                        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                            <div className="flex flex-wrap items-center gap-2">
                                {(phase === "idle" || phase === "review") && (
                                    <button
                                        type="button"
                                        onClick={begin}
                                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#005C55] text-white text-sm font-semibold shadow-sm hover:bg-[#0F766E] transition-colors"
                                    >
                                        <span
                                            className="material-symbols-outlined text-lg"
                                            style={{ fontVariationSettings: "'FILL' 1" }}
                                            aria-hidden="true"
                                        >
                                            fiber_manual_record
                                        </span>
                                        <span>{phase === "review" ? "Retake" : "Record (3-2-1)"}</span>
                                    </button>
                                )}

                                {phase === "recording" && (
                                    <button
                                        type="button"
                                        onClick={stop}
                                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#BA1A1A] text-white text-sm font-semibold shadow-sm hover:opacity-90 transition-opacity"
                                    >
                                        <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                            stop
                                        </span>
                                        <span>Stop</span>
                                    </button>
                                )}

                                {phase === "review" && (
                                    <button
                                        type="button"
                                        onClick={save}
                                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#15803D] text-white text-sm font-semibold shadow-sm hover:opacity-90 transition-opacity"
                                    >
                                        <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                            download
                                        </span>
                                        <span>Save {cur.word}.webm &amp; Next</span>
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={goNext}
                                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#EFF4FF] text-[#0B1C30] border border-slate-300 hover:border-[#005C55] text-sm font-semibold transition-colors"
                                >
                                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                        skip_next
                                    </span>
                                    <span>Skip</span>
                                </button>
                            </div>
                        </div>

                        <p className="text-xs text-[#3E4947] border-t border-slate-200 pt-3">
                            Stand back so your head to waist and both hands are in frame, with a plain background and light on your face. Start in a resting pose, sign once, and hold the end for a second.
                        </p>
                    </section>
                </div>
            </main>
        </div>
    );
}