import Icon from "./Icon";
import SkillChip from "./SkillChip";

function ListCard({ title, subtitle, items = [], chipType = "matched", icon = "sparkles", tone = "indigo" }) {
  return (
    <article className="panel list-card">
      <div className="panel__heading">
        <div className={`icon-tile icon-tile--${tone}`}>
          <Icon name={icon} size={19} />
        </div>
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>

      {items.length ? (
        <div className="chip-list">
          {items.map((item) => (
            <SkillChip key={item} text={item} type={chipType} />
          ))}
        </div>
      ) : (
        <p className="empty-copy">Nothing significant was found in this category.</p>
      )}
    </article>
  );
}

export default ListCard;
