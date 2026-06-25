function getScoreMeta(score) {
  if (score >= 85) return { label: "Excellent match", tone: "emerald" };
  if (score >= 72) return { label: "Strong match", tone: "blue" };
  if (score >= 55) return { label: "Promising match", tone: "amber" };
  return { label: "Needs tailoring", tone: "rose" };
}

function ScoreCard({ value, summary }) {
  const score = Math.min(100, Math.max(0, Number(value) || 0));
  const meta = getScoreMeta(score);

  return (
    <article className="score-card">
      <div className="score-card__copy">
        <span className={`status-pill status-pill--${meta.tone}`}>{meta.label}</span>
        <h2>Your resume match score</h2>
        <p>{summary}</p>
      </div>
      <div
        aria-label={`Overall score ${score} out of 100`}
        className={`score-ring score-ring--${meta.tone}`}
        style={{ "--score": `${score * 3.6}deg` }}
      >
        <div className="score-ring__inner">
          <strong>{score}</strong>
          <span>out of 100</span>
        </div>
      </div>
    </article>
  );
}

export default ScoreCard;
