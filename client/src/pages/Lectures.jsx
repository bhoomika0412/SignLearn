import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { listLectures, getLecture, deleteLecture, videoUrl } from "../utils/lectures";
import SignPlayer from "../components/SignPlayer";
import KeywordCard from "../components/KeywordCard";
import { textToSign, extractKeywords } from "../utils/textToSign";
import "./Lectures.css";

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const daysLeft = (d) => Math.max(0, Math.ceil((new Date(d) - Date.now()) / 86400000));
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
    const video = useRef(null);

    const load = () =>
        listLectures()
            .then(setItems)
            .catch(() => setError("Could not load lectures. Is the server running?"))
            .finally(() => setLoading(false));

    useEffect(() => {
        load();
    }, []);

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

    return (
        <div className="lec-page">
            <header className="lec-head">
                <h1>📚 Past lectures</h1>
                <Link className="lec-back" to={home}>← Back</Link>
            </header>

            {error && <p className="rec-err">{error}</p>}

            {open ? (
                <div className="lec-view">
                    <button className="lec-back" onClick={() => setOpen(null)}>← All lectures</button>
                    <div className="lec-grid">
                        <section className="lec-card">
                            <video
                                ref={video}
                                src={videoUrl(open._id)}
                                controls
                                playsInline
                                muted={muted}
                                onLoadedMetadata={fixDuration}
                                onTimeUpdate={(e) => setNow(e.currentTarget.currentTime)}
                                className="lec-video"
                            />
                            <h2>{open.title}</h2>
                            <p className="muted">
                                {open.teacher} · {new Date(open.createdAt).toLocaleString()} · Room {open.room}
                            </p>
                            <div className="lec-actions">
                                <button className="lec-back" onClick={() => setMuted((m) => !m)}>
                                    {muted ? "🔇 Sound off" : "🔊 Sound on"}
                                </button>
                                {user.role === "teacher" && (
                                    <button className="lec-del" onClick={() => remove(open._id)}>
                                        Delete recording
                                    </button>
                                )}
                            </div>
                        </section>

                        <div className="lec-side">
                            <section className="lec-card">
                                <h3>🤟 Sign language</h3>
                                <p className="lec-now">{activeText || "Press play. Signs for each sentence appear here."}</p>
                                <SignPlayer tokens={tokens} />
                                {keywords.length > 0 && (
                                    <div className="lec-keys">
                                        {keywords.map((k) => (
                                            <KeywordCard key={k.word} entry={k} />
                                        ))}
                                    </div>
                                )}
                            </section>

                            <section className="lec-card">
                                <h3>What the teacher said</h3>
                                {(!open.transcript || open.transcript.length === 0) && (
                                    <p className="muted">No captions were saved for this lecture.</p>
                                )}
                                <div className="lec-lines">
                                    {open.transcript?.map((l, i) => (
                                        <button
                                            key={i}
                                            className={`lec-line ${i === active ? "on" : ""}`}
                                            onClick={() => seek(l.t)}
                                        >
                                            <span>{clock(l.t)}</span> {l.text}
                                        </button>
                                    ))}
                                </div>
                            </section>
                        </div>
                    </div>
                </div>
            ) : loading ? (
                <p className="muted">Loading…</p>
            ) : items.length === 0 ? (
                <div className="lec-card">
                    <p className="muted" style={{ margin: 0 }}>
                        No recordings yet. When your teacher records a lesson, it will show up here and stay for 6 months.
                    </p>
                </div>
            ) : (
                <div className="lec-list">
                    {items.map((l) => (
                        <button key={l._id} className="lec-item" onClick={() => openLecture(l._id)}>
                            <div className="lec-play">▶</div>
                            <div>
                                <strong>{l.title}</strong>
                                <div className="muted">
                                    {new Date(l.createdAt).toLocaleDateString()} · {clock(l.duration)} · {l.teacher}
                                </div>
                                <div className="lec-expiry">
                                    Kept for {daysLeft(l.expiresAt)} more days {l.size ? `· ${mb(l.size)}` : ""}
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}