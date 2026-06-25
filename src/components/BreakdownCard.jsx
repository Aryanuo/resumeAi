import Icon from "./Icon";
import ProgressBar from "./ProgressBar";

function BreakdownCard({ title, description, percentage, weight, tone = "indigo", icon }) {
  const weightedScore = Math.round((percentage / 100) * weight);

  return (
    <article className="breakdown-card">
      <div className={`icon-tile icon-tile--${tone}`}>
        <Icon name={icon} size={19} />
      </div>
      <div className="breakdown-card__content">
        <div className="breakdown-card__heading">
          <div>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
          <strong>
            {weightedScore}<span>/{weight}</span>
          </strong>
        </div>
        <ProgressBar tone={tone} value={percentage} />
      </div>
    </article>
  );
}

export default BreakdownCard;
