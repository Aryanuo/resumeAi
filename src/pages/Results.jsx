import { useState } from "react";
import { useNavigate } from "react-router-dom";
import BreakdownCard from "../components/BreakdownCard";
import Icon from "../components/Icon";
import ListCard from "../components/ListCard";
import ProbabilityCard from "../components/ProbabilityCard";
import ScoreCard from "../components/ScoreCard";
import { getCurrentReport, saveOptimizedResume } from "../services/analysisCache";
import { rewriteResume } from "../services/rewriteResume";

const breakdownItems = [
  { key: "skillsMatch", title: "Skills match", description: "Required capabilities", weight: 40, tone: "indigo", icon: "sparkles" },
  { key: "experience", title: "Experience", description: "Relevant professional proof", weight: 20, tone: "blue", icon: "briefcase" },
  { key: "projects", title: "Projects", description: "Applied evidence", weight: 15, tone: "violet", icon: "layers" },
  { key: "education", title: "Education", description: "Academic alignment", weight: 10, tone: "amber", icon: "graduation" },
  { key: "resumeQuality", title: "Resume quality", description: "Clarity and ATS readiness", weight: 15, tone: "emerald", icon: "fileCheck" },
];

function Brand() {
  return (
    <button className="brand brand--button" onClick={() => window.location.assign("/")} type="button">
      <span className="brand__mark"><Icon name="sparkles" size={19} /></span>
      <span>RoleFit</span>
    </button>
  );
}

function InsightCard({ title, items = [], tone, icon }) {
  return (
    <article className="panel insight-card">
      <div className="panel__heading">
        <div className={`icon-tile icon-tile--${tone}`}><Icon name={icon} size={19} /></div>
        <h2>{title}</h2>
      </div>
      <ul className={`insight-list insight-list--${tone}`}>
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </article>
  );
}

function Metric({ label, value, caption }) {
  return (
    <article className="metric-card">
      <div><span>{label}</span><strong>{value}%</strong></div>
      <p>{caption}</p>
    </article>
  );
}

function Results() {
  const navigate = useNavigate();
  const [report] = useState(() => getCurrentReport());
  const [optimizedResume, setOptimizedResume] = useState(report?.optimizedResume || "");
  const [rewriting, setRewriting] = useState(false);
  const [rewriteError, setRewriteError] = useState("");
  const [copied, setCopied] = useState(false);

  if (!report?.analysis) {
    return (
      <main className="empty-state-page">
        <div className="empty-state panel">
          <span className="brand__mark"><Icon name="document" size={22} /></span>
          <h1>No report found</h1>
          <p>Run a resume review first and your complete match report will appear here.</p>
          <button className="primary-button" onClick={() => navigate("/")} type="button">
            Review a resume <Icon name="arrowRight" size={18} />
          </button>
        </div>
      </main>
    );
  }

  const { analysis } = report;
  const handleRewrite = async () => {
    setRewriting(true);
    setRewriteError("");
    try {
      const rewritten = await rewriteResume(report.resumeText, report.role, analysis);
      setOptimizedResume(rewritten);
      saveOptimizedResume(report.fingerprint, rewritten);
    } catch {
      setRewriteError("The AI rewrite service is unavailable. Check your Gemini API key and try again.");
    } finally {
      setRewriting(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(optimizedResume);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <main className="results-page">
      <header className="results-header">
        <div className="results-header__inner">
          <Brand />
          <div className="results-header__actions">
            <button className="ghost-button" onClick={() => window.print()} type="button">
              <Icon name="print" size={17} /> Print report
            </button>
            <button className="secondary-button" onClick={() => navigate("/")} type="button">
              <Icon name="refresh" size={17} /> New review
            </button>
          </div>
        </div>
      </header>

      <div className="results-container">
        <section className="report-heading">
          <button className="back-link" onClick={() => navigate("/")} type="button">
            <Icon name="arrowLeft" size={16} /> Back to analyzer
          </button>
          <div className="report-heading__row">
            <div>
              <span className="eyebrow">Resume match report</span>
              <h1>{report.role}</h1>
              <p><Icon name="document" size={15} /> {report.fileName}</p>
            </div>
            <span className="stable-badge"><Icon name="lock" size={14} /> Deterministic score</span>
          </div>
        </section>

        <section className="score-grid">
          <ScoreCard summary={analysis.summary} value={analysis.overallScore} />
          <div className="score-grid__side">
            <ProbabilityCard probability={analysis.hiringProbability} />
            <div className="metric-grid">
              <Metric label="Job match" value={analysis.jobMatch} caption="Role requirements" />
              <Metric label="Keyword match" value={analysis.keywordMatch} caption="ATS language" />
            </div>
          </div>
        </section>

        <section className="report-section">
          <div className="section-heading">
            <div><span>01</span><h2>Score breakdown</h2></div>
            <p>Fixed weights make every repeat analysis consistent.</p>
          </div>
          <div className="breakdown-grid">
            {breakdownItems.map((item) => (
              <BreakdownCard
                {...item}
                key={item.key}
                percentage={analysis.scoreBreakdown[item.key]}
              />
            ))}
          </div>
        </section>

        <section className="report-section">
          <div className="section-heading">
            <div><span>02</span><h2>Skills and ATS language</h2></div>
            <p>Role-standard expectations, refined by the job post and compared with your resume.</p>
          </div>
          <div className="two-column-grid">
            <ListCard
              chipType="keyword"
              icon="target"
              items={analysis.requiredSkills || analysis.matchedSkills}
              subtitle="Core expectations inferred from the role and job post"
              title="Required skills"
              tone="indigo"
            />
            <ListCard
              chipType="missing"
              icon="warning"
              items={analysis.missingSkills}
              subtitle="Only add these when they are truthful"
              title="Missing skills"
              tone="rose"
            />
            <ListCard
              chipType="keyword"
              icon="sparkles"
              items={analysis.matchedKeywords}
              subtitle="Job language already present"
              title="Matched keywords"
              tone="blue"
            />
            <ListCard
              chipType="warning"
              icon="document"
              items={analysis.missingKeywords}
              subtitle="Useful terms to consider while tailoring"
              title="Missing keywords"
              tone="amber"
            />
          </div>
        </section>

        <section className="report-section">
          <div className="section-heading">
            <div><span>03</span><h2>Recruiter perspective</h2></div>
            <p>The strongest evidence and the gaps likely to be noticed first.</p>
          </div>
          <div className="two-column-grid">
            <InsightCard icon="check" items={analysis.strengths} title="Strengths" tone="emerald" />
            <InsightCard icon="warning" items={analysis.weaknesses} title="Weaknesses" tone="rose" />
          </div>
        </section>

        <section className="report-section">
          <div className="section-heading">
            <div><span>04</span><h2>Action plan</h2></div>
            <p>Work from top to bottom for the highest return.</p>
          </div>
          <div className="action-grid">
            {[
              ["High priority", analysis.actionPlan.highPriority, "rose"],
              ["Medium priority", analysis.actionPlan.mediumPriority, "amber"],
              ["Polish", analysis.actionPlan.lowPriority, "blue"],
            ].map(([title, items, tone], index) => (
              <article className={`action-card action-card--${tone}`} key={title}>
                <span>0{index + 1}</span>
                <h3>{title}</h3>
                <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
              </article>
            ))}
          </div>
        </section>

        <section className="rewrite-panel">
          <div className="rewrite-panel__copy">
            <span className="icon-tile icon-tile--violet"><Icon name="sparkles" size={21} /></span>
            <div>
              <h2>Turn the feedback into a stronger draft</h2>
              <p>Use Gemini to improve wording while preserving the facts and structure of your resume.</p>
            </div>
          </div>
          {!optimizedResume && (
            <button className="primary-button primary-button--violet" disabled={rewriting} onClick={handleRewrite} type="button">
              {rewriting ? <><span className="spinner" /> Rewriting resume…</> : <>Generate improved draft <Icon name="arrowRight" size={18} /></>}
            </button>
          )}
          {rewriteError && <p className="rewrite-error"><Icon name="warning" size={16} /> {rewriteError}</p>}
        </section>

        {optimizedResume && (
          <section className="optimized-panel panel">
            <div className="optimized-panel__heading">
              <div><span className="eyebrow">AI-assisted draft</span><h2>Optimized resume</h2></div>
              <button className="secondary-button" onClick={handleCopy} type="button">
                <Icon name={copied ? "check" : "copy"} size={17} /> {copied ? "Copied" : "Copy text"}
              </button>
            </div>
            <pre>{optimizedResume}</pre>
          </section>
        )}

        <footer className="results-footer">
          <Brand />
          <p>Scores are guidance, not a hiring guarantee. Keep every resume claim factual.</p>
        </footer>
      </div>
    </main>
  );
}

export default Results;
