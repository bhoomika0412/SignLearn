import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { listLectures, getLecture, deleteLecture, videoUrl } from "../utils/lectures";
import SignPlayer from "../components/SignPlayer";
import KeywordCard from "../components/KeywordCard";
import { textToSign, extractKeywords } from "../utils/textToSign";
import "./Lectures.css";

const clock = (s) =>
    `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const daysLeft = (d) =>
    Math.max(0, Math.ceil((new Date(d) - Date.now()) / 86400000));
const mb = (b) => (b ? `${(b / 1048576).toFixed(0)} MB` : "");

export default function Lectures() {
    const { user } = useAuth();
    const home = user.role === "teacher" ? "/teacher" : "/student";
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [open, setOpen] = useState(null);
    const [now, setNow] = useState(0);
    const [muted, setMuted] = useState(user.role === "student"); // students can't hear, so start muted
    const [search, setSearch] = useState("");
    const [isSignFullscreen, setIsSignFullscreen] = useState(false);

    const video = useRef(null);
    const signStageRef = useRef(null);

    const load = () =>
        listLectures()
            .then(setItems)
            .catch(() => setError("Could not load lectures. Is the server running?"))
            .finally(() => setLoading(false));

    useEffect(() => {
        load();
    }, []);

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

    const openLecture = async (id) => {
        try {
            setNow(0);
            setOpen(await getLecture(id));
        } catch {
            setError("Could not open that lecture.");
        }
    };

    const remove = async (id) => {
        if (!window.confirm("Delete this recording for good?")) return;
        await deleteLecture(id);
        setOpen(null);
        load();
    };

    const seek = (t) => {
        if (!video.current) return;
        video.current.currentTime = t;
        video.current.play();
    };

    // browser-recorded videos report an infinite length until this nudge
    const fixDuration = (e) => {
        const v = e.currentTarget;
        if (v.duration === Infinity) {
            v.currentTime = 1e101;
            v.ontimeupdate = () => {
                v.ontimeupdate = null;
                v.currentTime = 0;
            };
        }
    };

    // which caption line is playing right now
    let active = -1;
    open?.transcript?.forEach((l, i) => {
        if (l.t <= now) active = i;
    });
    const activeText = active >= 0 ? open.transcript[active].text : "";

    // same sign conversion the live class uses
    const tokens = useMemo(() => textToSign(activeText), [activeText]);
    const keywords = useMemo(() => extractKeywords(tokens), [tokens]);

    const filteredItems = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return items;
        return items.filter(
            (l) =>
                l.title?.toLowerCase().includes(q) ||
                l.teacher?.toLowerCase().includes(q) ||
                new Date(l.createdAt).toLocaleDateString().toLowerCase().includes(q)
        );
    }, [items, search]);

    return (
        <div className="bg-[#F8F9FF] text-[#0B1C30] min-h-screen flex flex-col font-sans">
            {/* Classroom Top Bar */}
            <header className="sticky top-0 z-30 bg-white border-b border-slate-300">
                <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <Link to={home} className="flex items-center gap-2 shrink-0">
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
                            6-Month Archive
                        </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <Link
                            to={home}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EFF4FF] text-[#3E4947] hover:text-[#005C55] border border-slate-300 text-sm font-semibold transition-colors"
                        >
                            <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                arrow_back
                            </span>
                            <span>Back to Class</span>
                        </Link>
                        <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#CCFBF1] text-[#003733] text-sm font-semibold">
                            <span
                                className="material-symbols-outlined text-lg text-[#005C55]"
                                style={{ fontVariationSettings: "'FILL' 1" }}
                                aria-hidden="true"
                            >
                                video_library
                            </span>
                            <span>Lectures</span>
                        </span>
                    </div>
                </div>
            </header>

            <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
                {error && (
                    <div className="px-4 py-3 rounded-2xl bg-[#FFDAD6] text-[#93000A] text-sm font-semibold">
                        {error}
                    </div>
                )}

                {open ? (
                    /* Open Lecture Player View: Student Sign Video Focus */
                    <div className="flex flex-col gap-6">
                        {/* Top Action Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <button
                                    type="button"
                                    onClick={() => setOpen(null)}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-300 hover:border-[#005C55] text-sm font-semibold text-[#0B1C30] transition-colors"
                                >
                                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                        arrow_back
                                    </span>
                                    <span>All lectures</span>
                                </button>
                                <div>
                                    <h1 className="text-lg font-bold text-[#0B1C30] tabular-nums">
                                        {open.title}
                                    </h1>
                                    <p className="text-xs text-[#3E4947]">
                                        {open.teacher} · Room {open.room} ·{" "}
                                        {new Date(open.createdAt).toLocaleString()}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setMuted((m) => !m)}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EFF4FF] border border-slate-300 text-sm font-semibold text-[#0B1C30] hover:border-[#005C55] transition-colors"
                                >
                                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                        {muted ? "volume_off" : "volume_up"}
                                    </span>
                                    <span>{muted ? "Sound off" : "Sound on"}</span>
                                </button>

                                {user.role === "teacher" && (
                                    <button
                                        type="button"
                                        onClick={() => remove(open._id)}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFDAD6] text-[#93000A] text-sm font-semibold hover:opacity-90 transition-opacity"
                                    >
                                        <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                            delete
                                        </span>
                                        <span>Delete recording</span>
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Main Grid: Student Sign Video (Left 8 Cols) + Teacher Recording & Transcript (Right 4 Cols) */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                            {/* Left 8 Cols: Student Sign Video Stage (Fullscreen Target) */}
                            <section
                                ref={signStageRef}
                                aria-label="Student Sign Language Video"
                                className={
                                    isSignFullscreen
                                        ? "sl-sign-stage-fs relative h-screen w-screen bg-[#F4F7FC] p-6 flex flex-col justify-center items-center overflow-hidden"
                                        : "lg:col-span-8 bg-white rounded-3xl p-4 sm:p-6 border border-slate-300 shadow-[0_8px_24px_-4px_rgba(11,28,48,0.06)] flex flex-col gap-4"
                                }
                            >
                                {isSignFullscreen ? (
                                    <button
                                        type="button"
                                        onClick={toggleSignFullscreen}
                                        className="absolute top-5 right-5 z-20 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-300 text-[#005C55] text-sm font-semibold shadow-sm hover:bg-[#EFF4FF] transition-colors"
                                    >
                                        <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                            fullscreen_exit
                                        </span>
                                        <span>Exit full screen</span>
                                    </button>
                                ) : (
                                    <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
                                        <div className="flex items-center gap-2">
                                            <span
                                                className="material-symbols-outlined text-[#005C55] text-xl"
                                                style={{ fontVariationSettings: "'FILL' 1" }}
                                                aria-hidden="true"
                                            >
                                                sign_language
                                            </span>
                                            <h2 className="text-lg font-bold text-[#0B1C30]">
                                                Student Sign Video
                                            </h2>
                                            <span className="px-2.5 py-0.5 rounded-full bg-[#CCFBF1] text-[#003733] text-xs font-semibold">
                                                Primary View
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={toggleSignFullscreen}
                                            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#005C55] text-white text-sm font-semibold shadow-sm hover:bg-[#0F766E] transition-colors"
                                        >
                                            <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                                fullscreen
                                            </span>
                                            <span>Full screen</span>
                                        </button>
                                    </div>
                                )}

                                {/* SignPlayer Stage */}
                                <div
                                    className={
                                        isSignFullscreen
                                            ? "w-full max-w-5xl mx-auto flex items-center justify-center"
                                            : "rounded-2xl border border-slate-300 overflow-hidden bg-[#EFF4FF] p-3"
                                    }
                                >
                                    <div className="sl-sign-player-wrap w-full">
                                        <SignPlayer tokens={tokens} />
                                    </div>
                                </div>

                                {/* Active Sentence & Keyword Signs (hidden in fullscreen) */}
                                {!isSignFullscreen && (
                                    <div className="p-4 rounded-2xl bg-[#EFF4FF] border border-slate-300 flex flex-col gap-2 shrink-0">
                                        <span className="text-xs font-semibold text-[#3E4947]">
                                            CURRENT SENTENCE
                                        </span>
                                        <p className="text-sm text-[#0B1C30]">
                                            {activeText ||
                                                "Press play on the teacher recording. Signs for each sentence appear here."}
                                        </p>

                                        {keywords.length > 0 && (
                                            <div className="flex flex-wrap gap-2 pt-1">
                                                {keywords.map((k) => (
                                                    <KeywordCard key={k.word} entry={k} />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </section>

                            {/* Right 4 Cols: Compact Teacher Recording + Clickable Transcript */}
                            <aside className="lg:col-span-4 flex flex-col gap-6">
                                {/* Compact Teacher Recording (No fullscreen button) */}
                                <section className="bg-white rounded-3xl p-4 border border-slate-300 shadow-[0_8px_24px_-4px_rgba(11,28,48,0.06)] flex flex-col gap-3">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-base font-bold text-[#0B1C30]">
                                            Teacher Recording
                                        </h3>
                                        <span className="font-mono text-xs text-[#3E4947] tabular-nums">
                                            {clock(now)}
                                        </span>
                                    </div>
                                    <video
                                        ref={video}
                                        src={videoUrl(open._id)}
                                        controls
                                        controlsList="nodownload nofullscreen"
                                        disablePictureInPicture
                                        playsInline
                                        muted={muted}
                                        onLoadedMetadata={fixDuration}
                                        onTimeUpdate={(e) => setNow(e.currentTarget.currentTime)}
                                        className="w-full rounded-2xl bg-[#0B1C30] aspect-video"
                                    />
                                </section>

                                {/* Timestamped Transcript */}
                                <section className="bg-white rounded-3xl p-4 border border-slate-300 shadow-[0_8px_24px_-4px_rgba(11,28,48,0.06)] flex flex-col gap-3">
                                    <h3 className="text-base font-bold text-[#0B1C30]">
                                        What the teacher said
                                    </h3>
                                    {(!open.transcript || open.transcript.length === 0) && (
                                        <p className="text-sm text-[#3E4947]">
                                            No captions were saved for this lecture.
                                        </p>
                                    )}
                                    <div className="flex flex-col gap-1.5 max-h-80 overflow-y-auto pr-1">
                                        {open.transcript?.map((l, i) => (
                                            <button
                                                key={i}
                                                type="button"
                                                onClick={() => seek(l.t)}
                                                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-colors flex items-start gap-2.5 ${i === active
                                                    ? "bg-[#CCFBF1] text-[#003733] font-semibold border border-[#005C55]"
                                                    : "bg-[#EFF4FF] text-[#0B1C30] hover:border-[#005C55] border border-transparent"
                                                    }`}
                                            >
                                                <span className="font-mono text-xs text-[#005C55] pt-0.5 tabular-nums shrink-0">
                                                    {clock(l.t)}
                                                </span>
                                                <span>{l.text}</span>
                                            </button>
                                        ))}
                                    </div>
                                </section>
                            </aside>
                        </div>
                    </div>
                ) : (
                    /* Lectures List View */
                    <>
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                            <div className="flex flex-col gap-1">
                                <h1 className="text-3xl font-extrabold text-[#0B1C30]">
                                    Recorded Lectures
                                </h1>
                                <p className="text-sm text-[#3E4947]">
                                    Automatically saved for 6 months with live captions and ISL sign visuals.
                                </p>
                            </div>

                            <div className="relative">
                                <span
                                    className="material-symbols-outlined text-lg text-[#3E4947] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                    aria-hidden="true"
                                >
                                    search
                                </span>
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search by date or teacher..."
                                    aria-label="Search recorded lectures"
                                    className="pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#0B1C30] focus:outline-none focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55] w-full sm:w-64"
                                />
                            </div>
                        </div>

                        {loading ? (
                            <div className="bg-white rounded-3xl p-8 border border-slate-300 text-sm text-[#3E4947]">
                                Loading lectures…
                            </div>
                        ) : filteredItems.length === 0 ? (
                            <div className="bg-white rounded-3xl p-8 border border-slate-300">
                                <p className="text-sm text-[#3E4947] m-0">
                                    No recordings yet. When your teacher records a lesson, it will show up here and stay for 6 months.
                                </p>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-4">
                                {filteredItems.map((l) => (
                                    <button
                                        key={l._id}
                                        type="button"
                                        onClick={() => openLecture(l._id)}
                                        className="w-full text-left bg-white rounded-3xl p-4 sm:p-5 border border-slate-300 hover:border-[#005C55] shadow-[0_8px_24px_-4px_rgba(11,28,48,0.06)] flex items-center justify-between gap-4 transition-colors"
                                    >
                                        <div className="flex items-center gap-4 min-w-0">
                                            <span className="w-12 h-12 rounded-2xl bg-[#CCFBF1] text-[#005C55] inline-flex items-center justify-center shrink-0">
                                                <span
                                                    className="material-symbols-outlined text-2xl"
                                                    style={{ fontVariationSettings: "'FILL' 1" }}
                                                    aria-hidden="true"
                                                >
                                                    play_arrow
                                                </span>
                                            </span>
                                            <div className="flex flex-col gap-0.5 min-w-0">
                                                <h2 className="text-lg font-bold text-[#0B1C30] tabular-nums">
                                                    {l.title}
                                                </h2>
                                                <p className="text-sm text-[#3E4947] tabular-nums">
                                                    {new Date(l.createdAt).toLocaleDateString()} ·{" "}
                                                    {clock(l.duration)} · {l.teacher}
                                                </p>
                                                <p className="text-xs font-semibold text-[#B45309] tabular-nums">
                                                    Kept for {daysLeft(l.expiresAt)} more days{" "}
                                                    {l.size ? `· ${mb(l.size)}` : ""}
                                                </p>
                                            </div>
                                        </div>
                                        <span
                                            className="material-symbols-outlined text-xl text-[#3E4947] shrink-0 hidden sm:inline-block"
                                            aria-hidden="true"
                                        >
                                            chevron_right
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}