import { useCallback, useEffect, useRef, useState } from "react";

function pickMime() {
    const options = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
    return options.find((m) => window.MediaRecorder?.isTypeSupported?.(m)) || "";
}

export default function useLectureRecorder() {
    const [recording, setRecording] = useState(false);
    const [seconds, setSeconds] = useState(0);
    const [error, setError] = useState("");

    const recorder = useRef(null);
    const stream = useRef(null);
    const chunks = useRef([]);
    const startedAt = useRef(0);
    const timer = useRef(null);
    const lines = useRef([]);

    const start = useCallback(async (source = "camera") => {
        setError("");
        try {
            let s;
            if (source === "screen") {
                const screen = await navigator.mediaDevices.getDisplayMedia({ video: true });
                const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
                s = new MediaStream([...screen.getVideoTracks(), ...mic.getAudioTracks()]);
            } else {
                s = await navigator.mediaDevices.getUserMedia({
                    video: { width: 1280, height: 720 },
                    audio: true,
                });
            }
            stream.current = s;
            chunks.current = [];
            lines.current = [];

            const mimeType = pickMime();
            const r = new MediaRecorder(s, {
                ...(mimeType ? { mimeType } : {}),
                videoBitsPerSecond: 800_000, // keeps files small
            });
            r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
            r.start(5000);
            recorder.current = r;

            startedAt.current = Date.now();
            setSeconds(0);
            timer.current = setInterval(
                () => setSeconds(Math.floor((Date.now() - startedAt.current) / 1000)),
                1000
            );
            setRecording(true);
        } catch (err) {
            setError(
                err.name === "NotAllowedError"
                    ? "Permission was blocked. Allow camera/microphone and try again."
                    : "Could not start recording: " + err.message
            );
        }
    }, []);

    // remember a sentence the teacher sent, with its time in the video
    const addLine = useCallback((text) => {
        if (!recorder.current) return;
        lines.current.push({ t: (Date.now() - startedAt.current) / 1000, text });
    }, []);

    const stop = useCallback(
        () =>
            new Promise((resolve) => {
                const r = recorder.current;
                if (!r) return resolve(null);
                r.onstop = () => {
                    stream.current?.getTracks().forEach((t) => t.stop());
                    clearInterval(timer.current);
                    const blob = new Blob(chunks.current, { type: r.mimeType || "video/webm" });
                    const out = {
                        blob,
                        duration: Math.round((Date.now() - startedAt.current) / 1000),
                        lines: lines.current,
                    };
                    recorder.current = null;
                    setRecording(false);
                    resolve(out);
                };
                r.stop();
            }),
        []
    );

    // warn before closing the tab mid-recording
    useEffect(() => {
        if (!recording) return;
        const warn = (e) => {
            e.preventDefault();
            e.returnValue = "";
        };
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, [recording]);

    return { recording, seconds, error, start, stop, addLine };
}