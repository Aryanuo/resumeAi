import Icon from "../components/Icon";
import ResumeUpload from "../components/ResumeUpload";

function Brand() {
  return (
    <a aria-label="RoleFit home" className="brand" href="/">
      <span className="brand__mark"><Icon name="sparkles" size={19} /></span>
      <span>RoleFit</span>
    </a>
  );
}

function Upload() {
  return (
    <main className="upload-page">
      <div className="ambient ambient--one" />
      <div className="ambient ambient--two" />

      <header className="site-header">
        <Brand />
        <div className="header-badge"><Icon name="lock" size={14} /> Private by design</div>
      </header>

      <div className="upload-layout">
        <section className="upload-intro">
          <span className="eyebrow"><Icon name="sparkles" size={15} /> Recruiter-grade analysis</span>
          <h1>Know exactly how your resume <em>fits the role.</em></h1>
          <p>
            Get a clear, consistent match score with the evidence behind it—skills, gaps,
            strengths, and the next edits worth making.
          </p>

          <div className="feature-list">
            <div>
              <span><Icon name="target" size={19} /></span>
              <p><strong>Role-specific scoring</strong><small>Every point is tied to the job you want.</small></p>
            </div>
            <div>
              <span><Icon name="layers" size={19} /></span>
              <p><strong>Complete breakdown</strong><small>See skills, keywords, experience, and quality.</small></p>
            </div>
            <div>
              <span><Icon name="refresh" size={19} /></span>
              <p><strong>Consistent every time</strong><small>Identical inputs always produce the same result.</small></p>
            </div>
          </div>

          <div className="trust-row">
            <div className="avatar-stack" aria-hidden="true">
              <span>AK</span><span>JM</span><span>SR</span>
            </div>
            <p><strong>Built for focused job seekers</strong><small>No account or credit card required</small></p>
          </div>
        </section>

        <section className="upload-card">
          <div className="upload-card__heading">
            <span>Free resume review</span>
            <h2>Check your match</h2>
            <p>Three inputs. One practical report.</p>
          </div>
          <ResumeUpload />
        </section>
      </div>
    </main>
  );
}

export default Upload;
