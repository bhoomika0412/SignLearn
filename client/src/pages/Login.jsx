import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Login.css";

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
  const isLogin = mode === "login";

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = isLogin ? await login(f.email, f.password) : await register(f);
      nav(user.role === "teacher" ? "/teacher" : "/student");
    } catch (err) {
      setError(err.response?.data?.error || "Could not reach the server");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <aside className="login-brand">
        <span className="login-badge">🤟 SignLearn</span>
        <h2>Every word, understood.</h2>
        <p className="login-lead">
          Live captions and sign language, side by side, in every lesson.
        </p>
        <ul className="login-perks">
          <li><span className="tick">✓</span> Live captions as your teacher speaks</li>
          <li><span className="tick">✓</span> Sign animations for key words</li>
          <li><span className="tick">✓</span> One tap to say “I didn’t understand”</li>
        </ul>
      </aside>

      <main className="login-panel">
        <form className="login-card" onSubmit={submit}>
          <h1>{isLogin ? "Welcome back" : "Create your account"}</h1>
          <p className="login-sub">
            {isLogin ? "Log in to join your class." : "It only takes a minute."}
          </p>

          <div className="login-toggle">
            <button
              type="button"
              className={isLogin ? "on" : ""}
              onClick={() => setMode("login")}
            >
              Log in
            </button>
            <button
              type="button"
              className={!isLogin ? "on" : ""}
              onClick={() => setMode("register")}
            >
              Register
            </button>
          </div>

          {!isLogin && (
            <>
              <div className="login-field">
                <label htmlFor="name">Full name</label>
                <input
                  id="name"
                  autoComplete="name"
                  placeholder="e.g. Bhoomika M"
                  value={f.name}
                  onChange={set("name")}
                />
              </div>

              <div className="login-field">
                <label>I am a…</label>
                <div className="login-roles">
                  <button
                    type="button"
                    className={`login-role ${f.role === "student" ? "on" : ""}`}
                    onClick={() => setF({ ...f, role: "student" })}
                  >
                    <strong>🎓 Student</strong>
                    <span>Join a class</span>
                  </button>
                  <button
                    type="button"
                    className={`login-role ${f.role === "teacher" ? "on" : ""}`}
                    onClick={() => setF({ ...f, role: "teacher" })}
                  >
                    <strong>👩‍🏫 Teacher</strong>
                    <span>Run a class</span>
                  </button>
                </div>
              </div>

              {f.role === "teacher" && (
                <div className="login-field">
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

          <div className="login-field">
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

          <div className="login-field">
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

          {error && <div className="login-error" role="alert">{error}</div>}

          <button className="login-submit" disabled={busy}>
            {busy ? "Please wait…" : isLogin ? "Log in" : "Create account"}
          </button>
        </form>
      </main>
    </div>
  );
}