import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { socket } from "../socket";
import LiveCaption from "../components/LiveCaption";
import ConfusionButton from "../components/ConfusionButton";

export default function StudentPage() {
  const [params] = useSearchParams();
  const room = params.get("room") || "SCI8";
  const name = params.get("name") || "Arjun";

  const [sentence, setSentence] = useState("");

  useEffect(() => {
    const join = () => socket.emit("join", { room, role: "student", name });
    const onSentence = (d) => setSentence(d.text);
    join();
    socket.on("connect", join);
    socket.on("sentence", onSentence);
    return () => {
      socket.off("connect", join);
      socket.off("sentence", onSentence);
    };
  }, [room, name]);

  const missed = () =>
    socket.emit("confusion", {
      room,
      student: name,
      sentence,
      time: new Date().toLocaleTimeString(),
    });

  return (
    <div style={{ padding: 24, maxWidth: 900, margin: "0 auto" }}>
      <h1>Student · Room {room}</h1>
      <LiveCaption text={sentence} />
      <ConfusionButton disabled={!sentence} onClick={missed} />
    </div>
  );
}