function ProgressBar({ value, tone = "indigo", showValue = true }) {
  const safeValue = Math.min(100, Math.max(0, Number(value) || 0));

  return (
    <div className="progress">
      <div
        aria-label={`${safeValue}%`}
        aria-valuemax="100"
        aria-valuemin="0"
        aria-valuenow={safeValue}
        className="progress__track"
        role="progressbar"
      >
        <span
          className={`progress__fill progress__fill--${tone}`}
          style={{ width: `${safeValue}%` }}
        />
      </div>
      {showValue && <span className="progress__value">{safeValue}%</span>}
    </div>
  );
}

export default ProgressBar;
