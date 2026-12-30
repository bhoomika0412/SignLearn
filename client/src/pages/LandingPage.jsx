import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./LandingPage.css";

export default function LandingPage() {
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 10);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });

        // Fade sections in as they enter the screen
        const observer = new IntersectionObserver(
            (entries) =>
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("lp-in");
                        observer.unobserve(entry.target);
                    }
                }),
            { threshold: 0.1 }
        );
        document.querySelectorAll(".lp-reveal").forEach((el) => observer.observe(el));

        return () => {
            window.removeEventListener("scroll", onScroll);
            observer.disconnect();
        };
    }, []);

    return (
        <div className="lp-root bg-surface text-on-surface font-body min-h-screen flex flex-col">
            {/* Top Navigation */}
            <header
                className={`sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant transition-shadow ${scrolled ? "shadow-md" : ""
                    }`}
            >
                <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-page-margin h-16 flex items-center justify-between gap-gutter-md">
                    <a href="/" className="flex items-center gap-gutter-sm shrink-0">
                        <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-primary text-on-primary">
                            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                                sign_language
                            </span>
                        </span>
                        <span className="font-headline text-headline-sm text-on-surface">SignLearn</span>
                    </a>

                    <nav aria-label="Main navigation" className="hidden md:flex items-center gap-gutter-lg">
                        <a href="#roles" className="lp-link font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors">
                            Teacher
                        </a>
                        <a href="#roles" className="lp-link font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors">
                            Student
                        </a>
                        <a href="#how-it-works" className="lp-link font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors">
                            How It Works
                        </a>
                        <a href="/record" className="lp-link font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors">
                            Record
                        </a>
                    </nav>

                    <div className="flex items-center gap-gutter-sm shrink-0">
                        <button
                            type="button"
                            onClick={() => navigate("/login")}
                            className="lp-btn hidden sm:inline-flex items-center justify-center px-gutter-md py-2.5 rounded-md bg-surface-container-lowest text-primary border border-outline-variant hover:bg-primary-soft transition-colors font-label text-label-lg"
                        >
                            Login
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate("/login")}
                            className="lp-btn inline-flex items-center justify-center px-gutter-md sm:px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary shadow-sm hover:bg-primary-container transition-colors font-label text-label-lg"
                        >
                            Join Class
                        </button>
                    </div>
                </div>
            </header>

            <main className="flex-1">
                {/* Hero Section */}
                <section className="max-w-[1200px] mx-auto px-gutter-md sm:px-page-margin py-section">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
                        <div className="lp-reveal lg:col-span-6 flex flex-col gap-gutter-lg">
                            <div className="inline-flex items-center gap-gutter-sm self-start px-3 py-1.5 rounded-full bg-primary-soft text-on-primary-soft">
                                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                                    co_present
                                </span>
                                <span className="font-label text-label-sm">Live ISL Classroom &amp; Practice</span>
                            </div>

                            <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-on-surface text-balance">
                                Live Indian Sign Language for every classroom.
                            </h1>

                            <p className="font-body text-body-lg text-on-surface-variant text-pretty max-w-prose">
                                Speak or type your lesson in real time. Students follow along with instant captions,
                                realistic ISL sign demonstrations, and one-tap revision alerts.
                            </p>

                            <div className="flex flex-wrap items-center gap-gutter-md">
                                <button
                                    type="button"
                                    onClick={() => navigate("/login?role=teacher")}
                                    className="lp-btn inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-md bg-primary text-on-primary shadow-sm hover:bg-primary-container transition-colors font-label text-label-lg"
                                >
                                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                                        record_voice_over
                                    </span>
                                    <span>Start Teaching</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => navigate("/login?role=student")}
                                    className="lp-btn inline-flex items-center justify-center px-gutter-lg py-3.5 rounded-md bg-surface-container-lowest text-primary border border-outline-variant hover:bg-primary-soft transition-colors font-label text-label-lg"
                                >
                                    Join as Student
                                </button>
                            </div>

                            <div className="grid grid-cols-3 gap-gutter-md pt-gutter-sm border-t border-outline-variant">
                                <div>
                                    <p className="font-headline text-headline-sm text-on-surface tabular-nums">Live Captions</p>
                                    <p className="font-body text-body-md text-on-surface-variant">Speech to text &amp; ISL</p>
                                </div>
                                <div>
                                    <p className="font-headline text-headline-sm text-on-surface tabular-nums">120+ Signs</p>
                                    <p className="font-body text-body-md text-on-surface-variant">Real sign visuals</p>
                                </div>
                                <div>
                                    <p className="font-headline text-headline-sm text-on-surface tabular-nums">1-Tap Alert</p>
                                    <p className="font-body text-body-md text-on-surface-variant">Save &amp; revise anytime</p>
                                </div>
                            </div>
                        </div>

                        <div className="lp-reveal lg:col-span-6">
                            <div className="lp-card bg-surface-container-lowest rounded-xl p-gutter-md border border-outline-variant shadow-[0_8px_24px_-4px_rgba(11,28,48,0.06)]">
                                <img
                                    src="/images/hero_isl_classroom_real.jpg"
                                    alt="Indian learner demonstrating a sign in front of a laptop webcam during a live SignLearn class"
                                    className="w-full aspect-video object-cover object-top rounded-lg"
                                />
                                <div className="mt-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm p-gutter-md rounded-lg bg-surface-container-low">
                                    <div className="flex items-center gap-gutter-sm">
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container shrink-0 font-label text-label-sm">
                                            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                                                check_circle
                                            </span>
                                            Live Sync
                                        </span>
                                        <span className="font-body text-body-md text-on-surface">
                                            Room SCI8 · <strong>Namaste</strong>
                                        </span>
                                    </div>
                                    <span className="font-mono text-mono-md text-success tabular-nums">18 students</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Role Selection */}
                <section id="roles" className="bg-surface-container-low py-section border-y border-outline-variant">
                    <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-lg">
                        <div className="lp-reveal flex flex-col gap-gutter-xs">
                            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface">
                                Choose how you join the room
                            </h2>
                            <p className="font-body text-body-lg text-on-surface-variant">
                                One shared classroom for live speech, ISL sign visuals, and instant revision.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
                            <article className="lp-card lp-reveal h-full bg-surface-container-lowest rounded-xl p-gutter-lg border border-outline-variant shadow-[0_8px_24px_-4px_rgba(11,28,48,0.06)] flex flex-col justify-between gap-gutter-md">
                                <div className="flex flex-col gap-gutter-sm">
                                    <span className="inline-flex items-center justify-center w-12 h-12 rounded-md bg-primary-soft text-on-primary-soft">
                                        <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                                            co_present
                                        </span>
                                    </span>
                                    <h3 className="font-headline text-headline-md text-on-surface">I am a teacher</h3>
                                    <p className="font-body text-body-lg text-on-surface-variant">
                                        Speak or type your lesson and watch for student alerts.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => navigate("/login?role=teacher")}
                                    className="lp-btn self-start inline-flex items-center gap-gutter-sm font-label text-label-lg text-primary hover:text-primary-container transition-colors"
                                >
                                    <span>Start teaching</span>
                                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                                        arrow_forward
                                    </span>
                                </button>
                            </article>

                            <article className="lp-card lp-reveal h-full bg-surface-container-lowest rounded-xl p-gutter-lg border border-outline-variant shadow-[0_8px_24px_-4px_rgba(11,28,48,0.06)] flex flex-col justify-between gap-gutter-md">
                                <div className="flex flex-col gap-gutter-sm">
                                    <span className="inline-flex items-center justify-center w-12 h-12 rounded-md bg-secondary-soft text-on-secondary-soft">
                                        <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                                            school
                                        </span>
                                    </span>
                                    <h3 className="font-headline text-headline-md text-on-surface">I am a student</h3>
                                    <p className="font-body text-body-lg text-on-surface-variant">
                                        Follow the lesson with text, signs and pictures.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => navigate("/login?role=student")}
                                    className="lp-btn self-start inline-flex items-center gap-gutter-sm font-label text-label-lg text-secondary hover:text-on-secondary-soft transition-colors"
                                >
                                    <span>Join class</span>
                                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                                        arrow_forward
                                    </span>
                                </button>
                            </article>
                        </div>
                    </div>
                </section>

                {/* Realistic Sign Cards Preview */}
                <section id="how-it-works" className="max-w-[1200px] mx-auto px-gutter-md sm:px-page-margin py-section">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
                        <div className="lp-reveal lg:col-span-6 flex flex-col gap-gutter-md">
                            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface">
                                Live speech becomes realistic ISL sign cards
                            </h2>
                            <p className="font-body text-body-lg text-on-surface-variant">
                                As the teacher speaks, key terms and greetings appear as clear, real-world sign demonstrations and keyword cards that students can tap to revise anytime.
                            </p>
                            <div className="flex flex-wrap gap-gutter-sm pt-gutter-xs">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant font-label text-label-sm text-on-surface">
                                    <span className="material-symbols-outlined text-primary text-body-md" aria-hidden="true">
                                        photo_camera
                                    </span>
                                    Realistic Sign Visuals
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant font-label text-label-sm text-on-surface">
                                    <span className="material-symbols-outlined text-secondary text-body-md" aria-hidden="true">
                                        bookmark_added
                                    </span>
                                    Saved for Revision
                                </span>
                            </div>
                        </div>

                        <div className="lg:col-span-6 grid grid-cols-2 gap-gutter-md items-stretch">
                            <article className="lp-card lp-reveal h-full bg-surface-container-lowest rounded-lg p-gutter-md border border-outline-variant shadow-[0_8px_24px_-4px_rgba(11,28,48,0.06)] flex flex-col gap-gutter-sm">
                                <div className="overflow-hidden rounded-md">
                                    <img
                                        src="/images/sign_namaste_real.jpg"
                                        alt="Realistic photograph of ISL Namaste hand sign"
                                        className="lp-zoom w-full aspect-square object-cover rounded-md"
                                    />
                                </div>
                                <header>
                                    <h3 className="font-headline text-title-lg text-on-surface">Namaste / Hello</h3>
                                    <p className="font-body text-body-md text-on-surface-variant">Greeting · Live Card</p>
                                </header>
                            </article>

                            <article className="lp-card lp-reveal h-full bg-surface-container-lowest rounded-lg p-gutter-md border border-outline-variant shadow-[0_8px_24px_-4px_rgba(11,28,48,0.06)] flex flex-col gap-gutter-sm">
                                <div className="overflow-hidden rounded-md">
                                    <img
                                        src="/images/sign_thank_you_real.jpg"
                                        alt="Realistic photograph of ISL Thank You hand sign"
                                        className="lp-zoom w-full aspect-square object-cover rounded-md"
                                    />
                                </div>
                                <header>
                                    <h3 className="font-headline text-title-lg text-on-surface">Thank You</h3>
                                    <p className="font-body text-body-md text-on-surface-variant">Politeness · Live Card</p>
                                </header>
                            </article>
                        </div>
                    </div>
                </section>

                {/* 3-Step Classroom Flow */}
                <section id="classroom-flow" className="bg-surface-container-low py-section border-t border-outline-variant">
                    <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-page-margin grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
                        <article className="lp-card lp-reveal h-full bg-surface-container-lowest rounded-lg p-gutter-lg border border-outline-variant shadow-[0_8px_24px_-4px_rgba(11,28,48,0.06)] flex flex-col gap-gutter-sm">
                            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary text-on-primary font-headline text-title-lg tabular-nums">
                                1
                            </span>
                            <h3 className="font-headline text-title-lg text-on-surface">Teacher speaks</h3>
                            <p className="font-body text-body-md text-on-surface-variant">
                                Speech becomes live text instantly.
                            </p>
                        </article>

                        <article className="lp-card lp-reveal h-full bg-surface-container-lowest rounded-lg p-gutter-lg border border-outline-variant shadow-[0_8px_24px_-4px_rgba(11,28,48,0.06)] flex flex-col gap-gutter-sm">
                            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-secondary text-on-secondary font-headline text-title-lg tabular-nums">
                                2
                            </span>
                            <h3 className="font-headline text-title-lg text-on-surface">Student sees it</h3>
                            <p className="font-body text-body-md text-on-surface-variant">
                                Text, sign clips and keyword picture cards.
                            </p>
                        </article>

                        <article className="lp-card lp-reveal h-full bg-surface-container-lowest rounded-lg p-gutter-lg border border-outline-variant shadow-[0_8px_24px_-4px_rgba(11,28,48,0.06)] flex flex-col gap-gutter-sm">
                            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-warning text-on-warning font-headline text-title-lg tabular-nums">
                                3
                            </span>
                            <h3 className="font-headline text-title-lg text-on-surface">Tap if missed</h3>
                            <p className="font-body text-body-md text-on-surface-variant">
                                The teacher is alerted and the sentence is saved to revise.
                            </p>
                        </article>
                    </div>
                </section>
            </main>

            <footer className="bg-surface-container-lowest border-t border-outline-variant py-gutter-lg">
                <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-page-margin flex flex-wrap items-center justify-between gap-gutter-md">
                    <p className="font-body text-body-md text-on-surface-variant">
                        SignLearn · Accessible Indian Sign Language Learning Overview
                    </p>
                    <div className="flex items-center gap-gutter-lg">
                        <a href="#accessibility" className="font-label text-label-sm text-on-surface-variant hover:text-primary">
                            Accessibility
                        </a>
                        <a href="#privacy" className="font-label text-label-sm text-on-surface-variant hover:text-primary">
                            Camera Privacy
                        </a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
