import "./Doubt.css";

export default function DoubtPanel({ doubts = [], onDismiss }) {
    if (doubts.length === 0) {
        return <p className="doubt-empty">No questions yet. Students’ questions appear here with a beep.</p>;
    }
    return (
        <div className="doubt-list">
            {doubts.map((d) => (
                <div key={d.id} className="doubt-item">
                    <div className="doubt-item-head">
                        <span>🙋 {d.student}</span>
                        <span>{d.time}</span>
                    </div>
                    <p>{d.text}</p>
                    <button className="doubt-done" onClick={() => onDismiss(d.id)}>
                        ✓ Answered
                    </button>
                </div>
            ))}
        </div>
    );
}