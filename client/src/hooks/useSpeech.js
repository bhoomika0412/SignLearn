import { useEffect, useRef, useState } from "react";

const BLOCKED =
    "Microphone is blocked. Click the lock icon in the address bar, set Microphone to Allow, then reload the page.";

const SPEECH_ERRORS = {
    "not-allowed": BLOCKED,
    "service-not-allowed":
        "Chrome's speech service is not allowed here. Use Chrome or Edge, and check chrome://settings/content/microphone.",
    "audio-capture":
        "No microphone found. Plug one in, or choose it in Windows Settings > System > Sound > Input.",
    network:
        "Speech recognition could not reach Google's servers. Check your internet, turn off any VPN or ad blocker, or try Edge. You can still type or use the demo buttons.",
    "language-not-supported": "The browser does not support this speech language.",
};
const FATAL = new Set(Object.keys(SPEECH_ERRORS));

function micMessage(e) {
    switch (e?.name) {
        case "NotAllowedError":
        case "SecurityError":
            return BLOCKED;
        case "NotFoundError":
            return SPEECH_ERRORS["audio-capture"];
        case "NotReadableError":
            return "Another app is using the microphone. Close Zoom, Meet or Teams and try again.";
        default:
            return "Could not open the microphone: " + (e?.message || "unknown error");
    }
}

export default function useSpeech({ onFinal, lang = "en-IN" }) {
    const SR =
        typeof window !== "undefined"
            ? window.SpeechRecognition || window.webkitSpeechRecognition
            : null;

    const recRef = useRef(null);
    const wantRef = useRef(false); // true while the teacher wants the mic on
    const onFinalRef = useRef(onFinal);
    const streamRef = useRef(null);
    const ctxRef = useRef(null);
    const rafRef = useRef(0);
    const restartRef = useRef(0);

    const [status, setStatus] = useState("idle"); // idle | starting | listening
    const [level, setLevel] = useState(0);
    const [speaking, setSpeaking] = useState(false);
    const [interim, setInterim] = useState("");
    const [error, setError] = useState("");
    const [lastCode, setLastCode] = useState("");

    useEffect(() => {
        onFinalRef.current = onFinal;
    }, [onFinal]);

    const stopMeter = () => {
        cancelAnimationFrame(rafRef.current);
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        ctxRef.current?.close().catch(() => { });
        ctxRef.current = null;
        setLevel(0);
    };

    // live volume bar so you can see the mic hears you
    const startMeter = (stream) => {
        try {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            const ctx = new Ctx();
            ctx.resume?.();
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 512;
            ctx.createMediaStreamSource(stream).connect(analyser);
            const data = new Uint8Array(analyser.fftSize);
            ctxRef.current = ctx;
            let last = 0;
            const tick = (t) => {
                rafRef.current = requestAnimationFrame(tick);
                if (t - last < 60) return;
                last = t;
                analyser.getByteTimeDomainData(data);
                let sum = 0;
                for (let i = 0; i < data.length; i++) {
                    const v = (data[i] - 128) / 128;
                    sum += v * v;
                }
                setLevel(Math.min(1, Math.sqrt(sum / data.length) * 5));
            };
            rafRef.current = requestAnimationFrame(tick);
        } catch {
            // the meter is only a helper, never block speech because of it
        }
    };

    const buildRecognizer = () => {
        const rec = new SR();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = lang;
        rec.maxAlternatives = 1;

        rec.onaudiostart = () => setStatus("listening");
        rec.onspeechstart = () => setSpeaking(true);
        rec.onspeechend = () => setSpeaking(false);

        rec.onresult = (e) => {
            setError("");
            let live = "";
            for (let i = e.resultIndex; i < e.results.length; i++) {
                const r = e.results[i];
                if (r.isFinal) {
                    const text = r[0].transcript.trim();
                    if (text) onFinalRef.current?.(text);
                } else {
                    live += r[0].transcript;
                }
            }
            setInterim(live);
        };

        rec.onerror = (e) => {
            setLastCode(e.error);
            if (FATAL.has(e.error)) {
                setError(SPEECH_ERRORS[e.error]);
                wantRef.current = false;
                stopMeter();
                setStatus("idle");
            } else if (e.error === "no-speech") {
                setError("Didn't hear anything yet. Speak closer to the microphone.");
            }
        };

        // Chrome ends the session after silence, so restart while the mic is "on"
        rec.onend = () => {
            setInterim("");
            setSpeaking(false);
            if (wantRef.current) {
                clearTimeout(restartRef.current);
                restartRef.current = setTimeout(() => {
                    if (!wantRef.current) return;
                    try {
                        rec.start();
                    } catch {
                        // already started, ignore
                    }
                }, 300);
            } else {
                setStatus("idle");
            }
        };

        return rec;
    };

    const start = async () => {
        if (!SR || wantRef.current) return;
        setError("");
        setLastCode("");
        setInterim("");
        setStatus("starting");

        if (!navigator.mediaDevices?.getUserMedia) {
            setStatus("idle");
            setError("The microphone needs a secure page. Open the site on localhost or an https link.");
            return;
        }

        // ask for permission first, so the Allow popup always appears
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            startMeter(stream);
        } catch (e) {
            setStatus("idle");
            setError(micMessage(e));
            return;
        }

        wantRef.current = true;
        const rec = buildRecognizer();
        recRef.current = rec;
        try {
            rec.start();
        } catch (e) {
            setError("Could not start speech recognition: " + e.message);
        }
    };

    const stop = () => {
        wantRef.current = false;
        clearTimeout(restartRef.current);
        try {
            recRef.current?.stop();
        } catch {
            // ignore
        }
        stopMeter();
        setStatus("idle");
        setSpeaking(false);
        setInterim("");
    };

    useEffect(
        () => () => {
            wantRef.current = false;
            clearTimeout(restartRef.current);
            try {
                recRef.current?.abort();
            } catch {
                // ignore
            }
            stopMeter();
        },
        []
    );

    return {
        supported: !!SR,
        listening: status !== "idle",
        status,
        level,
        speaking,
        interim,
        error,
        lastCode,
        start,
        stop,
    };
}