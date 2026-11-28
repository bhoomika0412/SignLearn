import { useState } from "react";
import { Link } from "react-router-dom";

export default function Home() {
    const [room, setRoom] = useState("SCI8");
    const [name, setName] = useState("Arjun");

    const r = encodeURIComponent(room.trim().toUpperCase() || "SCI8");
    const n = encodeURIComponent(name.trim() || "Student");

    return (
        <>
            <section className="hero">
                <h1>
                    <span className="grad">Every classroom,</span>
                    <br />
                    every student.
                </h1>
                <p className="lead">
                    The teacher speaks. Students see live captions, sign language and picture
                    cards, and can tell the teacher the moment they miss something.
                </p>
            </section>

            <section className="panel join">
                <div className="join-grid">
                    <label className="field">
                        <span>Room code</span>
                        <input
                            className="input"
                            value={room}
                            onChange={(e) => setRoom(e.target.value)}
                            maxLength={12}
                        />
                    </label>
                    <label className="field">
                        <span>Student name</span>
                        <input
                            className="input"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            maxLength={20}
                        />
                    </label>
                </div>
            </section>

            <section className="role-grid">
                <Link className="role-card" to={`/teacher?room=${r}`}>
                    <div className="role-emoji" aria-hidden="true">👩‍🏫</div>
                    <h2>I am a teacher</h2>
                    <p>Speak or type your lesson and watch for student alerts.</p>
                    <span className="role-go">Start teaching →</span>
                </Link>
                <Link className="role-card" to={`/student?room=${r}&name=${n}`}>
                    <div className="role-emoji" aria-hidden="true">🧒</div>
                    <h2>I am a student</h2>
                    <p>Follow the lesson with text, signs and pictures.</p>
                    <span className="role-go">Join class →</span>
                </Link>
            </section>

            <section className="steps">
                <div className="step">
                    <div className="step-num">1</div>
                    <h3>Teacher speaks</h3>
                    <p>Speech becomes live text instantly.</p>
                </div>
                <div className="step">
                    <div className="step-num">2</div>
                    <h3>Student sees it</h3>
                    <p>Text, sign clips and keyword picture cards.</p>
                </div>
                <div className="step">
                    <div className="step-num">3</div>
                    <h3>Tap if missed</h3>
                    <p>The teacher is alerted and the sentence is saved to revise.</p>
                </div>
            </section>
        </>
    );
}