import { useEffect, useRef, useState } from "react";

export default function useSpeech({ onFinal, lang = "en-IN" }) {
  const recRef = useRef(null);
  const wantRef = useRef(false); // true while the teacher wants the mic on
  const onFinalRef = useRef(onFinal);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState("");

  const supported =
    typeof window !== "undefined" &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    onFinalRef.current = onFinal;
  }, [onFinal]);

  useEffect(() => {
    if (!supported) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = lang;

    rec.onresult = (e) => {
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
      if (e.error === "not-allowed") {
        setError("Microphone blocked. Allow it in the browser address bar.");
        wantRef.current = false;
        setListening(false);
      } else if (e.error !== "no-speech" && e.error !== "aborted") {
        setError(e.error);
      }
    };

    // Chrome stops recognition after silence, so restart while the mic is "on"
    rec.onend = () => {
      setInterim("");
      if (wantRef.current) {
        try { rec.start(); } catch {}
      } else {
        setListening(false);
      }
    };

    recRef.current = rec;
    return () => {
      wantRef.current = false;
      rec.abort();
    };
  }, [lang, supported]);

  const start = () => {
    if (!recRef.current) return;
    setError("");
    wantRef.current = true;
    try { recRef.current.start(); } catch {}
    setListening(true);
  };

  const stop = () => {
    wantRef.current = false;
    recRef.current?.stop();
    setListening(false);
  };

  return { supported: !!supported, listening, interim, error, start, stop };
}