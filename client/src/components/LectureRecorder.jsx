import { useState } from "react";
import { uploadLecture } from "../utils/lectures";
import "../pages/Lectures.css";

const clock = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function LectureRecorder({ rec, room }) {
  const [title, setTitle] = useState("");
  const [source, setSource] = useState("camera");
  const [progress, setProgress] = useState(null);
  const [pending, setPending] = useState(null); // a recording that failed to upload
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");

  const save = async (out) => {
    setErr("");
    setDone(false);
    try {
      setProgress(0);
      await uploadLecture(
        {
          ...out,
          room,
          title: title.trim() || `Lesson ${new Date().toLocaleDateString()}`,
        },
        setProgress
      );
      setPending(null);
      setTitle("");
      setDone(true);
    } catch (e) {
      setPending(out); // keep it so the lesson isn't lost
      setErr(e.response?.data?.error || "Upload failed. Your recording is kept, so try again.");
    } finally {
      setProgress(null);
    }
  };

  const finish = async () => {
    const out = await rec.stop();
    if (out) save(out);
  };

  const saving = progress !== null;

  return (
    <div className="rec-box">
      {!rec.recording && !saving && (
        <>
          <input
            className="rec-input"
            placeholder="Lesson title (e.g. Photosynthesis, Class 8)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="rec-row">
            <select
              className="rec-input"
              value={source}
              onChange={(e) => setSource(e.target.value)}
            >
              <option value="camera">Camera + microphone</option>
              <option value="screen">Screen + microphone</option>
            </select>
            <button className="rec-start" onClick={() => rec.start(source)}>
              ● Start recording
            </button>
          </div>
        </>
      )}

      {rec.recording && (
        <div className="rec-live">
          <span className="rec-dot" /> Recording <strong>{clock(rec.seconds)}</strong>
          <button className="rec-stop" onClick={finish}>
            ■ Stop &amp; save
          </button>
        </div>
      )}

      {saving && (
        <div>
          <div className="rec-bar"><div style={{ width: `${progress}%` }} /></div>
          <p className="muted">Saving lecture… {progress}%</p>
        </div>
      )}

      {rec.error && <p className="rec-err">{rec.error}</p>}
      {err && <p className="rec-err">{err}</p>}
      {pending && !saving && (
        <button className="rec-start" onClick={() => save(pending)}>
          Retry upload
        </button>
      )}
      {done && <p className="rec-ok">Saved ✓ Find it under Lectures. It is kept for 6 months.</p>}
    </div>
  );
}