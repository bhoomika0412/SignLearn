import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
    const { login, register } = useAuth();
    const nav = useNavigate();
    const [mode, setMode] = useState("login");
    const [busy, setBusy] = useState(false);
    const [f, setF] = useState({
        name: "",
        email: "",
        password: "",
        role: "student",
        teacherCode: "",
    });
    const [error, setError] = useState("");
    const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        setBusy(true);
        try {
            const user =
                mode === "login" ? await login(f.email, f.password) : await register(f);
            nav(user.role === "teacher" ? "/teacher" : "/student");
        } catch (err) {
            setError(err.response?.data?.error || "Could not reach the server");
        } finally {
            setBusy(false);
        }
    };

    const isLogin = mode === "login";

    return (
        <div className="auth">
            <aside className="auth-brand">
                <div className="logo">🤟 SignLearn</div>
                <h2>Every word, understood.</h2>
                <p>Live captions and sign language, side by side, in every lesson.</p>
                <ul className="auth-perks">
                    <li>✓ Live captions as your teacher speaks</li>
                    <li>✓ Sign animations for key words</li>
                    <li>✓ One tap to say “I didn’t understand”</li>
                </ul>
            </aside>

            <main className="auth-panel">
                <form className="card auth-card" onSubmit={submit}>
                    <h1>{isLogin ? "Welcome back" : "Create your account"}</h1>
                    <p className="muted">
                        {isLogin ? "Log in to join your class." : "It only takes a minute."}
                    </p>

                    <div className="segmented" style={{ marginTop: 8 }}>
                        <button
                            type="button"
                            className={isLogin ? "active" : ""}
                            onClick={() => setMode("login")}
                        >
                            Log in
                        </button>
                        <button
                            type="button"
                            className={!isLogin ? "active" : ""}
                            onClick={() => setMode("register")}
                        >
                            Register
                        </button>
                    </div>

                    {!isLogin && (
                        <>
                            <div className="field">
                                <label htmlFor="name">Full name</label>
                                <input
                                    id="name"
                                    autoComplete="name"
                                    placeholder="e.g. Bhoomika M"
                                    value={f.name}
                                    onChange={set("name")}
                                />
                            </div>

                            <div className="field">
                                <label>I am a…</label>
                                <div className="roles">
                                    <button
                                        type="button"
                                        className={`role-card ${f.role === "student" ? "active" : ""}`}
                                        onClick={() => setF({ ...f, role: "student" })}
                                    >
                                        <strong>🎓 Student</strong>
                                        <span>Join a class</span>
                                    </button>
                                    <button
                                        type="button"
                                        className={`role-card ${f.role === "teacher" ? "active" : ""}`}
                                        onClick={() => setF({ ...f, role: "teacher" })}
                                    >
                                        <strong>👩‍🏫 Teacher</strong>
                                        <span>Run a class</span>
                                    </button>
                                </div>
                            </div>

                            {f.role === "teacher" && (
                                <div className="field">
                                    <label htmlFor="code">Teacher code</label>
                                    <input
                                        id="code"
                                        placeholder="Ask your school for the code"
                                        value={f.teacherCode}
                                        onChange={set("teacherCode")}
                                    />
                                </div>
                            )}
                        </>
                    )}

                    <div className="field">
                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            value={f.email}
                            onChange={set("email")}
                        />
                    </div>

                    <div className="field">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            autoComplete={isLogin ? "current-password" : "new-password"}
                            placeholder="At least 6 characters"
                            value={f.password}
                            onChange={set("password")}
                        />
                    </div>

                    {error && <div className="alert" role="alert">{error}</div>}

                    <button className="btn-primary btn-block" disabled={busy}>
                        {busy ? "Please wait…" : isLogin ? "Log in" : "Create account"}
                    </button>
                </form>
            </main>
        </div>
    );
}