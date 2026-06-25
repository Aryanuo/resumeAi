import Icon from "./Icon";

const probabilityConfig = {
  "Very High": {
    tone: "emerald",
    message: "Your resume is highly competitive for this role.",
  },
  High: {
    tone: "blue",
    message: "You are a strong candidate with a few useful improvements left.",
  },
  Medium: {
    tone: "amber",
    message: "You have relevant foundations, but important gaps remain.",
  },
  Low: {
    tone: "rose",
    message: "Tailor the resume further before submitting your application.",
  },
};

function ProbabilityCard({ probability }) {
  const data = probabilityConfig[probability] || probabilityConfig.Medium;

  return (
    <article className={`probability-card probability-card--${data.tone}`}>
      <div className={`icon-tile icon-tile--${data.tone}`}>
        <Icon name="target" size={21} />
      </div>
      <div>
        <span>Estimated shortlist readiness</span>
        <h3>{probability}</h3>
        <p>{data.message}</p>
      </div>
    </article>
  );
}

export default ProbabilityCard;
