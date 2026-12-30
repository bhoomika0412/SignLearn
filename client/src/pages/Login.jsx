import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const param = params.get("role");
  const lockedRole = param === "teacher" || param === "student" ? param : null;
  const [selectedRole, setRole] = useState("student");
  const role = lockedRole || selectedRole;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roomCode, setRoomCode] = useState("");

  const { login, register, logout } = useAuth();
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [teacherCode, setTeacherCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = isSignup
        ? await register({ name, email, password, role, teacherCode })
        : await login(email, password);
      if (lockedRole && user.role !== lockedRole) {
        logout();
        setError(`This is a ${user.role} account. Please use the ${user.role} login.`);
        return;
      }
      // The saved account decides the role, not the toggle
      const path = user.role === "teacher" ? "/preview/teacher" : "/preview/student";
      navigate(roomCode ? `${path}?room=${encodeURIComponent(roomCode)}` : path);
    } catch (err) {
      setError(err.response?.data?.error || "Could not reach the server");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-[#F8FAF9] text-[#12201E] min-h-screen flex flex-col font-sans">
      {/* Minimal Auth Top Bar */}
      <header className="bg-white border-b border-slate-300">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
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
            <span className="font-bold text-xl text-[#12201E]">SignLearn</span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3E4947] hover:text-[#005C55] transition-colors"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      {/* Centered 2-Column Login Stage */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-10 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left 6 Cols: Login Card */}
          <section className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-slate-300 shadow-[0_8px_24px_-4px_rgba(18,32,30,0.06)] flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <h1 className="text-3xl font-extrabold text-[#12201E]">{isSignup
                ? `Create your ${lockedRole ? lockedRole + " " : ""}account`
                : lockedRole
                  ? `${lockedRole === "teacher" ? "Teacher" : "Student"} sign in`
                  : "Welcome back"}</h1>
              <p className="text-sm text-[#3E4947]">
                Sign in to join your live ISL classroom or continue your practice.
              </p>
            </div>

            {/* Role Toggle */}
            {!lockedRole && (
              <div
                role="tablist"
                aria-label="Select role"
                className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F1F5F4] border border-slate-300"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={role === "student"}
                  onClick={() => setRole("student")}
                  className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all ${role === "student"
                    ? "bg-white text-[#005C55] shadow-sm"
                    : "text-[#3E4947] hover:text-[#12201E]"
                    }`}
                >
                  <span
                    className="material-symbols-outlined text-lg"
                    style={{ fontVariationSettings: role === "student" ? "'FILL' 1" : "'FILL' 0" }}
                    aria-hidden="true"
                  >
                    school
                  </span>
                  <span>Student</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={role === "teacher"}
                  onClick={() => setRole("teacher")}
                  className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all ${role === "teacher"
                    ? "bg-white text-[#005C55] shadow-sm"
                    : "text-[#3E4947] hover:text-[#12201E]"
                    }`}
                >
                  <span
                    className="material-symbols-outlined text-lg"
                    style={{ fontVariationSettings: role === "teacher" ? "'FILL' 1" : "'FILL' 0" }}
                    aria-hidden="true"
                  >
                    co_present
                  </span>
                  <span>Teacher</span>
                </button>
              </div>
            )}

            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              {isSignup && (
                <div className="flex flex-col gap-1">
                  <label htmlFor="signup-name" className="text-xs font-semibold tracking-wide text-[#3E4947]">
                    FULL NAME
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-[#12201E] focus:outline-none focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55]"
                  />
                </div>
              )}

              {isSignup && role === "teacher" && (
                <div className="flex flex-col gap-1">
                  <label htmlFor="signup-code" className="text-xs font-semibold tracking-wide text-[#3E4947]">
                    TEACHER CODE
                  </label>
                  <input
                    id="signup-code"
                    type="text"
                    required
                    value={teacherCode}
                    onChange={(e) => setTeacherCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-[#12201E] focus:outline-none focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55]"
                  />
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="login-email"
                  className="text-xs font-semibold tracking-wide text-[#3E4947]"
                >
                  EMAIL ADDRESS
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-[#12201E] focus:outline-none focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="text-xs font-semibold tracking-wide text-[#3E4947]"
                  >
                    PASSWORD
                  </label>
                </div>
                <input
                  id="login-password"
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-[#12201E] focus:outline-none focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="login-room"
                  className="text-xs font-semibold tracking-wide text-[#3E4947]"
                >
                  CLASSROOM CODE (OPTIONAL)
                </label>
                <input
                  id="login-room"
                  type="text"
                  placeholder="e.g. SCI8"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 font-mono text-sm text-[#12201E] focus:outline-none focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55]"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#005C55] text-white text-sm font-semibold shadow-sm hover:bg-[#0F766E] transition-colors"
              >
                {busy ? "Please wait..." : isSignup ? "Create account" : "Sign In"}
              </button>
            </form>

            <div className="pt-3 border-t border-slate-300 flex items-center justify-center gap-1.5 text-sm">
              <span className="text-[#3E4947]">{isSignup ? "Already have an account?" : "New to SignLearn?"}</span>
              <button
                type="button"
                onClick={() => {
                  setIsSignup(!isSignup);
                  setError("");
                }}
                className="font-semibold text-[#005C55] hover:text-[#0F766E]"
              >
                {isSignup ? "Sign in" : "Create an account"}
              </button>
            </div>
          </section>

          {/* Right 6 Cols: Classroom Preview Card */}
          <aside className="lg:col-span-6 flex flex-col gap-6">
            <div className="bg-white rounded-3xl p-4 border border-slate-300 shadow-[0_8px_24px_-4px_rgba(18,32,30,0.06)] flex flex-col gap-4">
              <img
                src="/images/hero_isl_classroom_real.jpg"
                alt="Learner practicing Indian Sign Language in front of a laptop webcam"
                className="w-full aspect-video object-cover rounded-2xl"
              />
              <div className="p-4 rounded-2xl bg-[#F1F5F4] flex flex-col gap-3">
                <h2 className="text-lg font-bold text-[#12201E]">
                  Accessible classrooms, live and on-demand
                </h2>
                <ul className="flex flex-col gap-2">
                  <li className="flex items-center gap-2 text-sm text-[#3E4947]">
                    <span
                      className="material-symbols-outlined text-[#15803D] text-lg"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span>Real-time speech-to-text and ISL sign visuals</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm text-[#3E4947]">
                    <span
                      className="material-symbols-outlined text-[#15803D] text-lg"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span>Recorded lessons stored for 6 months</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm text-[#3E4947]">
                    <span
                      className="material-symbols-outlined text-[#15803D] text-lg"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span>One-tap revision alerts during live class</span>
                  </li>
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}