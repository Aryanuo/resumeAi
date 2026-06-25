import Icon from "./Icon";

function SkillChip({ text, type = "matched" }) {
  const icon = type === "matched" ? "check" : type === "missing" ? "x" : "sparkles";

  return (
    <span className={`skill-chip skill-chip--${type}`}>
      <Icon name={icon} size={14} />
      {text}
    </span>
  );
}

export default SkillChip;
