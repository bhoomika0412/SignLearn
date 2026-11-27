import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div style={{ padding: 24, textAlign: "center" }}>
      <h1>SignLearn</h1>
      <p>Every classroom, every student.</p>
      <p style={{ fontSize: 24 }}>
        <Link to="/teacher">I am a teacher</Link> · <Link to="/student">I am a student</Link>
      </p>
    </div>
  );
}