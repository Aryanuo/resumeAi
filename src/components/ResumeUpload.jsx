import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCachedAnalysis, createAnalysisFingerprint, saveReport } from "../services/analysisCache";
import { analyzeResume } from "../services/analyzeResume";
import { extractResumeText } from "../services/parsePdf";
import Icon from "./Icon";

const acceptedExtensions = ["pdf", "docx", "txt"];

function ResumeUpload() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [role, setRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [error, setError] = useState("");
  const [loadingMessage, setLoadingMessage] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const selectFile = (candidate) => {
    if (!candidate) return;
    const extension = candidate.name.split(".").pop()?.toLowerCase();
    if (!acceptedExtensions.includes(extension)) {
      setError("Please upload a PDF, DOCX, or TXT resume.");
      return;
    }
    setError("");
    setFile(candidate);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!role.trim()) {
      setError("Add the job title you are targeting.");
      return;
    }
    if (jobDescription.trim().length < 80) {
      setError("Paste a fuller job description so the comparison is meaningful.");
      return;
    }
    if (!file) {
      setError("Choose your resume file to continue.");
      return;
    }

    try {
      setLoadingMessage("Reading your resume…");
      const resumeText = await extractResumeText(file);
      const fingerprint = await createAnalysisFingerprint(role, jobDescription, resumeText);
      let analysis = getCachedAnalysis(fingerprint);

      if (!analysis || analysis.version !== 4) {
        setLoadingMessage("Gemini is building the role baseline and matching your evidence…");
        analysis = await analyzeResume(resumeText, role.trim(), jobDescription.trim());
      } else {
        setLoadingMessage("Loading your saved analysis…");
      }

      saveReport({
        fingerprint,
        analysis,
        role: role.trim(),
        jobDescription: jobDescription.trim(),
        resumeText,
        fileName: file.name,
        analyzedAt: new Date().toISOString(),
      });
      navigate("/results");
    } catch (submitError) {
      setError(submitError.message || "We could not analyze this resume. Please try again.");
    } finally {
      setLoadingMessage("");
    }
  };

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor="role">Target role</label>
        <div className="input-shell">
          <Icon name="briefcase" size={18} />
          <input
            id="role"
            onChange={(event) => setRole(event.target.value)}
            placeholder="e.g. Senior Frontend Engineer"
            type="text"
            value={role}
          />
        </div>
      </div>

      <div className="form-field">
        <div className="label-row">
          <label htmlFor="job-description">Job description</label>
          <span>{jobDescription.length.toLocaleString()} characters</span>
        </div>
        <textarea
          id="job-description"
          onChange={(event) => setJobDescription(event.target.value)}
          placeholder="Paste the complete job description here. The more context you provide, the sharper your match report will be."
          rows="8"
          value={jobDescription}
        />
      </div>

      <div className="form-field">
        <label htmlFor="resume-file">Resume</label>
        <button
          className={`drop-zone ${isDragging ? "drop-zone--active" : ""}`}
          onClick={() => fileInputRef.current?.click()}
          onDragEnter={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            selectFile(event.dataTransfer.files[0]);
          }}
          type="button"
        >
          <span className="drop-zone__icon"><Icon name="upload" size={24} /></span>
          <span>
            <strong>{file ? file.name : "Drop your resume here"}</strong>
            <small>{file ? `${(file.size / 1024).toFixed(0)} KB · ready to review` : "or click to browse · PDF, DOCX, TXT · max 10 MB"}</small>
          </span>
          {file && (
            <span
              aria-label="Remove selected file"
              className="drop-zone__remove"
              onClick={(event) => {
                event.stopPropagation();
                setFile(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              role="button"
              tabIndex="0"
            >
              <Icon name="x" size={17} />
            </span>
          )}
        </button>
        <input
          accept=".pdf,.docx,.txt"
          className="sr-only"
          id="resume-file"
          onChange={(event) => selectFile(event.target.files[0])}
          ref={fileInputRef}
          type="file"
        />
      </div>

      {error && (
        <div className="form-error" role="alert">
          <Icon name="warning" size={18} />
          {error}
        </div>
      )}

      <button className="primary-button" disabled={Boolean(loadingMessage)} type="submit">
        {loadingMessage ? (
          <>
            <span className="spinner" />
            {loadingMessage}
          </>
        ) : (
          <>
            Analyze my resume
            <Icon name="arrowRight" size={19} />
          </>
        )}
      </button>

      <p className="privacy-note">
        <Icon name="lock" size={14} />
        Your resume text is sent securely to Gemini for semantic comparison.
      </p>
    </form>
  );
}

export default ResumeUpload;
