const CACHE_PREFIX = "rolefit:analysis:";
const CURRENT_REPORT_KEY = "rolefit:current-report";
const FINGERPRINT_VERSION = "role-baseline-semantic-v2:gemini-2.5-flash";

function canonicalize(value) {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function fallbackHash(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export async function createAnalysisFingerprint(role, jobDescription, resumeText) {
  const canonicalInput = [
    FINGERPRINT_VERSION,
    canonicalize(role),
    canonicalize(jobDescription),
    canonicalize(resumeText),
  ].join("\n---\n");

  if (!globalThis.crypto?.subtle) return fallbackHash(canonicalInput);

  const bytes = new TextEncoder().encode(canonicalInput);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function getCachedAnalysis(fingerprint) {
  try {
    const cached = localStorage.getItem(`${CACHE_PREFIX}${fingerprint}`);
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
}

export function saveReport(report) {
  localStorage.setItem(`${CACHE_PREFIX}${report.fingerprint}`, JSON.stringify(report.analysis));
  localStorage.setItem(CURRENT_REPORT_KEY, JSON.stringify(report));
}

export function getCurrentReport() {
  try {
    const report = localStorage.getItem(CURRENT_REPORT_KEY);
    return report ? JSON.parse(report) : null;
  } catch {
    return null;
  }
}

export function saveOptimizedResume(fingerprint, content) {
  const report = getCurrentReport();
  if (!report || report.fingerprint !== fingerprint) return;
  saveReport({ ...report, optimizedResume: content });
}
