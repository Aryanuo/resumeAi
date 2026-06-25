import { GoogleGenAI } from "@google/genai";

export const ANALYSIS_VERSION = 4;
export const ANALYSIS_MODEL = "gemini-2.5-flash";
export const SCORING_VERSION = "role-baseline-semantic-v3";

// Fallback order if the primary model is busy or overloaded
const MODEL_FALLBACK_CHAIN = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite" // Ultra-fast, highly resilient backup tier
];

const MATCH_VALUES = {
  strong: 1,
  partial: 0.5,
  missing: 0,
  not_applicable: 0,
};

const ASSESSMENT_SCORES = {
  strong: 90,
  partial: 55, 
  missing: 0,  
  not_applicable: 75,
};

const SKILL_CATEGORIES = new Set([
  "hard_skill",
  "certification",
  "domain_knowledge",
]);

const GENERIC_ATS_TERMS = new Set([
  "applicant", "apply", "candidate", "code", "company", "culture",
  "development", "developer", "driven", "employee", "foundation", "home",
  "implement", "individual", "intern", "internship", "join", "organization",
  "passion", "people", "role", "social", "software", "team", "technology",
  "work", "workplace",
]);

const ACTION_VERBS = [
  "achieved", "automated", "built", "created", "delivered", "designed",
  "developed", "drove", "implemented", "improved", "increased", "launched",
  "led", "managed", "optimized", "reduced", "scaled", "shipped",
];

const SECTION_PATTERNS = {
  experience: /\b(experience|employment|work history|professional background|internship)\b/i,
  projects: /\b(projects?|portfolio|selected work)\b/i,
  education: /\b(education|academic|university|college|bachelor|master|b\.?tech|m\.?tech)\b/i,
  skills: /\b(skills?|technologies|technical expertise|competencies|tech stack)\b/i,
  certifications: /\b(certifications?|certificates?|credentials?)\b/i,
  summary: /\b(summary|profile|objective|about me)\b/i,
};

export const semanticResponseSchema = {
  type: "object",
  required: [
    "companyName",
    "roleSummary",
    "requirements",
    "atsTerms",
    "projectAssessment",
    "experienceAssessment",
    "educationAssessment",
    "strengths",
    "weaknesses",
    "suggestions",
  ],
  properties: {
    companyName: { type: "string" },
    roleSummary: { type: "string" },
    requirements: {
      type: "array",
      items: {
        type: "object",
        required: ["name", "category", "priority", "match", "evidence", "explanation"],
        properties: {
          name: { type: "string" },
          category: { type: "string" },
          priority: { type: "string" },
          match: { type: "string" },
          evidence: { type: "string" },
          explanation: { type: "string" },
        },
      },
    },
    atsTerms: {
      type: "array",
      items: {
        type: "object",
        required: ["term", "priority", "match", "evidence"],
        properties: {
          term: { type: "string" },
          priority: { type: "string" },
          match: { type: "string" },
          evidence: { type: "string" },
        },
      },
    },
    projectAssessment: {
      type: "object",
      required: ["match", "relevantProjectCount", "explanation"],
      properties: {
        match: { type: "string" },
        relevantProjectCount: { type: "integer" },
        explanation: { type: "string" },
      },
    },
    experienceAssessment: {
      type: "object",
      required: ["match", "requiredYears", "demonstratedYears", "explanation"],
      properties: {
        match: { type: "string" },
        requiredYears: { type: "number" },
        demonstratedYears: { type: "number" },
        explanation: { type: "string" },
      },
    },
    educationAssessment: {
      type: "object",
      required: ["match", "isRequired", "explanation"],
      properties: {
        match: { type: "string" },
        isRequired: { type: "boolean" },
        explanation: { type: "string" },
      },
    },
    strengths: {
      type: "array",
      items: { type: "string" },
    },
    weaknesses: {
      type: "array",
      items: { type: "string" },
    },
    suggestions: {
      type: "array",
      items: { type: "string" },
    },
  },
};

function clamp(value, min = 0, max = 100) {
  return Math.min(max, Math.max(min, Math.round(Number(value) || 0)));
}

function normalize(value = "") {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9+#.]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanText(value, maxLength = 220) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function uniqueStrings(items, limit = 8) {
  const seen = new Set();
  const output = [];

  for (const item of items || []) {
    const cleaned = cleanText(item);
    const key = normalize(cleaned);
    if (!cleaned || seen.has(key)) continue;
    seen.add(key);
    output.push(cleaned);
    if (output.length === limit) break;
  }

  return output;
}

function safeEnum(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

function weightedMatchScore(items) {
  if (!items.length) return 40;

  let earned = 0;
  let available = 0;

  for (const item of items) {
    const weight = item.priority === "required" ? 2 : 1;
    available += weight;
    earned += weight * (MATCH_VALUES[item.match] ?? 0);
  }

  return clamp((earned / available) * 100);
}

function isUsefulAtsTerm(term, companyName) {
  const normalizedTerm = normalize(term);
  const normalizedCompany = normalize(companyName);
  if (!normalizedTerm || normalizedTerm.length < 3) return false;
  if (GENERIC_ATS_TERMS.has(normalizedTerm)) return false;
  if (normalizedCompany && (
    normalizedTerm === normalizedCompany ||
    normalizedCompany.includes(normalizedTerm) ||
    normalizedTerm.includes(normalizedCompany)
  )) return false;
  return true;
}

function sanitizeSemanticComparison(raw) {
  const companyName = cleanText(raw?.companyName, 100);
  const requirementsByKey = new Map();

  for (const requirement of raw?.requirements || []) {
    const name = cleanText(requirement?.name, 80);
    const category = safeEnum(requirement?.category, [
      "hard_skill", "soft_skill", "experience", "education", "certification",
      "responsibility", "domain_knowledge",
    ], "responsibility");
    if (!name) continue;

    const cleaned = {
      name,
      category,
      priority: safeEnum(requirement?.priority, ["required", "preferred"], "preferred"),
      match: safeEnum(requirement?.match, ["strong", "partial", "missing"], "missing"),
      evidence: cleanText(requirement?.evidence, 180),
      explanation: cleanText(requirement?.explanation, 220),
    };
    const key = `${category}:${normalize(name)}`;
    const existing = requirementsByKey.get(key);

    if (!existing || (
      cleaned.priority === "required" && existing.priority !== "required"
    )) {
      requirementsByKey.set(key, cleaned);
    }
  }

  const requirements = [...requirementsByKey.values()]
    .sort((a, b) => {
      if (a.priority !== b.priority) return a.priority === "required" ? -1 : 1;
      if (a.category !== b.category) return a.category.localeCompare(b.category);
      return a.name.localeCompare(b.name);
    })
    .slice(0, 30);

  if (!requirements.length) {
    throw new Error("Gemini could not identify usable job requirements. Try a more complete job description.");
  }

  const atsTermsByKey = new Map();
  for (const atsTerm of raw?.atsTerms || []) {
    const term = cleanText(atsTerm?.term, 80);
    if (!isUsefulAtsTerm(term, companyName)) continue;
    const key = normalize(term);
    if (atsTermsByKey.has(key)) continue;
    atsTermsByKey.set(key, {
      term,
      priority: safeEnum(atsTerm?.priority, ["required", "preferred"], "preferred"),
      match: safeEnum(atsTerm?.match, ["strong", "partial", "missing"], "missing"),
      evidence: cleanText(atsTerm?.evidence, 180),
    });
  }

  const atsTerms = [...atsTermsByKey.values()]
    .sort((a, b) => {
      if (a.priority !== b.priority) return a.priority === "required" ? -1 : 1;
      return a.term.localeCompare(b.term);
    })
    .slice(0, 18);

  return {
    companyName,
    roleSummary: cleanText(raw?.roleSummary, 260),
    requirements,
    atsTerms,
    projectAssessment: {
      match: safeEnum(raw?.projectAssessment?.match, [
        "strong", "partial", "missing", "not_applicable",
      ], "missing"),
      relevantProjectCount: Math.min(20, Math.max(0, Math.round(
        Number(raw?.projectAssessment?.relevantProjectCount) || 0,
      ))),
      explanation: cleanText(raw?.projectAssessment?.explanation, 260),
    },
    experienceAssessment: {
      match: safeEnum(raw?.experienceAssessment?.match, [
        "strong", "partial", "missing", "not_applicable",
      ], "missing"),
      requiredYears: Math.min(50, Math.max(0, Number(raw?.experienceAssessment?.requiredYears) || 0)),
      demonstratedYears: Math.min(50, Math.max(0, Number(raw?.experienceAssessment?.demonstratedYears) || 0)),
      explanation: cleanText(raw?.experienceAssessment?.explanation, 260),
    },
    educationAssessment: {
      match: safeEnum(raw?.educationAssessment?.match, [
        "strong", "partial", "missing", "not_applicable",
      ], "not_applicable"),
      isRequired: Boolean(raw?.educationAssessment?.isRequired),
      explanation: cleanText(raw?.educationAssessment?.explanation, 260),
    },
    strengths: uniqueStrings(raw?.strengths),
    weaknesses: uniqueStrings(raw?.weaknesses),
    suggestions: uniqueStrings(raw?.suggestions),
  };
}

function calculateResumeQuality(resumeText) {
  const normalizedResume = normalize(resumeText);
  const sectionCount = Object.values(SECTION_PATTERNS)
    .filter((pattern) => pattern.test(resumeText)).length;
  const hasEmail = /\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/i.test(resumeText);
  const hasPhone = /(?:\+?\d[\d\s()-]{7,}\d)/.test(resumeText);
  const actionCount = ACTION_VERBS
    .filter((verb) => (` ${normalizedResume} `).includes(` ${verb} `)).length;
  const metricCount = (resumeText.match(/\b\d+(?:\.\d+)?%|\b\d+[kKmM+]\b/g) || []).length;
  const wordCount = normalizedResume.split(" ").filter(Boolean).length;
  const lengthScore = wordCount >= 250 && wordCount <= 1100 ? 20 : wordCount >= 150 ? 12 : 5;

  return clamp(
    lengthScore +
    Math.min(sectionCount, 5) * 8 +
    (hasEmail ? 8 : 0) +
    (hasPhone ? 7 : 0) +
    Math.min(actionCount, 5) * 3 +
    Math.min(metricCount, 3) * 3,
  );
}

function calculateProjectScore(assessment) {
  const base = ASSESSMENT_SCORES[assessment.match] ?? 20;
  const evidenceBonus = Math.min(assessment.relevantProjectCount, 3) * 3;
  return clamp(base + evidenceBonus);
}

function calculateExperienceScore(experienceAssessment, projectAssessment) {
  let base = ASSESSMENT_SCORES[experienceAssessment.match] ?? 20;
  
  if (experienceAssessment.match === "missing" && (projectAssessment.match === "strong" || projectAssessment.match === "partial")) {
    base = 42; 
  }

  if (!experienceAssessment.requiredYears) return clamp(base);
  const yearsRatio = Math.min(1, experienceAssessment.demonstratedYears / experienceAssessment.requiredYears);
  return clamp(base * 0.8 + yearsRatio * 20);
}

function calculateEducationScore(assessment) {
  if (!assessment.isRequired || assessment.match === "not_applicable") return 80;
  return clamp(ASSESSMENT_SCORES[assessment.match] ?? 20);
}

function getProbability(score) {
  if (score >= 85) return "Very High";
  if (score >= 72) return "High";
  if (score >= 55) return "Medium";
  return "Low";
}

function buildActionPlan(comparison) {
  const missingRequired = comparison.requirements
    .filter((item) => item.priority === "required" && item.match === "missing");
  const partialRequired = comparison.requirements
    .filter((item) => item.priority === "required" && item.match === "partial");
  const missingPreferred = comparison.requirements
    .filter((item) => item.priority === "preferred" && item.match === "missing");

  const highPriority = uniqueStrings([
    ...missingRequired.slice(0, 4).map((item) => (
      `Address ${item.name} only if you can support it with real experience; otherwise treat it as a genuine role gap.`
    )),
    ...partialRequired.slice(0, 2).map((item) => (
      `Strengthen the evidence for ${item.name}: ${item.explanation}`
    )),
  ], 5);

  const mediumPriority = uniqueStrings([
    ...comparison.suggestions,
    ...missingPreferred.slice(0, 2).map((item) => (
      `Consider showing evidence for the preferred requirement: ${item.name}.`
    )),
  ], 5);

  return {
    highPriority: highPriority.length
      ? highPriority
      : ["Lead with the strongest evidence for the role's core responsibilities."],
    mediumPriority: mediumPriority.length
      ? mediumPriority
      : ["Tighten the most relevant bullets and place them earlier in the resume."],
    lowPriority: ["Proofread formatting and keep every added claim factual."],
  };
}

export function buildDeterministicAnalysis(comparisonInput, resumeText, role) {
  const comparison = sanitizeSemanticComparison(comparisonInput);
  const extractedSkillRequirements = comparison.requirements
    .filter((item) => SKILL_CATEGORIES.has(item.category));
  const skillRequirements = extractedSkillRequirements.length
    ? extractedSkillRequirements
    : comparison.atsTerms.map((item) => ({
      name: item.term,
      category: "hard_skill",
      priority: item.priority,
      match: item.match,
      evidence: item.evidence,
      explanation: item.match === "missing"
        ? "No supporting resume evidence was identified."
        : "Relevant resume evidence was identified.",
    }));
  if (!skillRequirements.length) {
    throw new Error("Gemini could not establish a skill baseline for this role. Use a more specific role title.");
  }
  const coreSkillRequirements = skillRequirements.filter((item) => item.priority === "required");
  const requiredSkillRequirements = coreSkillRequirements.length
    ? coreSkillRequirements
    : skillRequirements;
  const allScoredRequirements = comparison.requirements.filter((item) => item.category !== "education");

  const skillsMatch = weightedMatchScore(
    skillRequirements.length ? skillRequirements : allScoredRequirements,
  );
  const keywordMatch = comparison.atsTerms.length
    ? weightedMatchScore(comparison.atsTerms)
    : skillsMatch;
  const projects = calculateProjectScore(comparison.projectAssessment);
  const experience = calculateExperienceScore(comparison.experienceAssessment, comparison.projectAssessment);
  const education = calculateEducationScore(comparison.educationAssessment);
  const resumeQuality = calculateResumeQuality(resumeText);
  const jobMatch = weightedMatchScore(allScoredRequirements);
  const overallScore = clamp(
    skillsMatch * 0.4 +
    projects * 0.15 +
    experience * 0.2 +
    education * 0.1 +
    resumeQuality * 0.15,
  );

  const matchedSkills = skillRequirements
    .filter((item) => item.match !== "missing")
    .map((item) => item.name);
  const requiredSkills = requiredSkillRequirements.map((item) => item.name);
  const missingSkills = requiredSkillRequirements
    .filter((item) => item.match === "missing")
    .map((item) => item.name);
  const matchedKeywords = comparison.atsTerms
    .filter((item) => item.match !== "missing")
    .map((item) => item.term);
  const missingKeywords = comparison.atsTerms
    .filter((item) => item.match === "missing")
    .map((item) => item.term);
  const missingRequirements = comparison.requirements
    .filter((item) => item.match === "missing");

  const strengths = comparison.strengths.length
    ? comparison.strengths
    : matchedSkills.slice(0, 5).map((skill) => `The resume demonstrates relevant evidence for ${skill}.`);
  const weaknesses = comparison.weaknesses.length
    ? comparison.weaknesses
    : missingRequirements.slice(0, 5).map((item) => `${item.name}: ${item.explanation}`);
  const strongestMatches = matchedSkills.slice(0, 3);
  const summary = `This resume scores ${overallScore}/100 for the ${role} role. ${
    strongestMatches.length
      ? `Its clearest alignment is ${strongestMatches.join(", ")}.`
      : "The current resume shows limited direct evidence for the role's core requirements."
  } ${missingRequirements.length
    ? `${missingRequirements.length} meaningful requirement${missingRequirements.length === 1 ? "" : "s"} still need stronger evidence.`
    : "No major required qualification was identified as completely missing."}`;

  return {
    version: ANALYSIS_VERSION,
    analysisMethod: "Gemini role-baseline extraction with deterministic scoring",
    model: comparisonInput?.usedModel || ANALYSIS_MODEL,
    scoringVersion: SCORING_VERSION,
    overallScore,
    jobMatch,
    keywordMatch,
    hiringProbability: getProbability(overallScore),
    scoreBreakdown: {
      skillsMatch,
      projects,
      experience,
      education,
      resumeQuality,
    },
    requiredSkills,
    matchedSkills,
    missingSkills,
    matchedKeywords,
    missingKeywords,
    summary,
    strengths,
    weaknesses,
    gapAnalysis: missingRequirements
      .slice(0, 8)
      .map((item) => `${item.name}: ${item.explanation}`),
    actionPlan: buildActionPlan(comparison),
    suggestions: comparison.suggestions,
    semanticComparison: comparison,
  };
}

async function requestSemanticComparison(ai, prompt) {
  let lastError;

  // Sequentially steps down models if one hits a temporary server bottleneck
  for (const modelName of MODEL_FALLBACK_CHAIN) {
    const maxAttempts = 3; 
    
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            temperature: 0,
            topP: 0.1,
            seed: 24061996,
            candidateCount: 1,
            maxOutputTokens: 8192,
            responseMimeType: "application/json",
            responseJsonSchema: semanticResponseSchema,
          },
        });
        
        return { response, usedModel: modelName };
      } catch (error) {
        lastError = error;
        const statusCode = error?.status || error?.status_code;
        const isTemporary = statusCode === 429 || statusCode === 503;
        
        if (!isTemporary) throw error; // Immediately halt on structural/auth runtime errors

        if (attempt === maxAttempts - 1) {
          console.warn(`Model variant "${modelName}" overloaded. Transferring request execution to secondary fallback chain.`);
          break; 
        }

        // Production-safe Truncated Exponential Backoff + Jitter
        const baseDelay = 1000; 
        const exponentialDelay = baseDelay * Math.pow(2, attempt);
        const jitter = Math.random() * 1000; 
        const totalDelay = exponentialDelay + jitter;

        await new Promise((resolve) => globalThis.setTimeout(resolve, totalDelay));
      }
    }
  }

  throw new Error("All responsive upstream Gemini clusters are currently under heavy load. Please try again shortly.", { cause: lastError });
}

export function buildSemanticPrompt(resumeText, role, jobDescription) {
  return `
You are a senior recruiter and ATS analyst. Compare one resume with one target role and job description.
Your job is semantic extraction and evidence matching only. Do not calculate any score.

TARGET ROLE
${role}

JOB DESCRIPTION
${jobDescription}

RESUME
${resumeText}

REQUIREMENT RULES
- Treat the TARGET ROLE as the primary source of the role's professional skill baseline.
- Use your hiring knowledge to infer 5-12 mainstream core skills for that role even when the job
  description is short, generic, poorly written, or mostly company marketing.
- Use the job description to refine specialization, industry, seniority, tools, responsibilities,
  and any explicit requirements. Do not let a vague description erase standard role expectations.
- For internships and entry-level roles, infer realistic fundamentals rather than senior-level
  architecture, leadership, scale, or years-of-experience expectations.
- Do not add niche tools merely because they are sometimes associated with the role. Add a tool
  when it is explicit in the description or broadly foundational for the named role.
- Every recognized role should produce hard_skill or domain_knowledge requirements. Keep tools and
  capabilities as separate, concise canonical entries.
- Extract genuine hiring requirements: named skills/tools, domain knowledge, qualifications,
  experience, certifications, soft skills, and substantial responsibilities.
- Ignore company names, locations, benefits, equal-opportunity text, culture statements,
  marketing language, application instructions, and generic words such as join, home, passion,
  individual, driven, team, developer, development, software, code, technology, or intern.
- Merge synonyms and variants into one canonical requirement. Examples: React.js = React,
  RESTful services = REST APIs, CI CD = CI/CD.
- Mark mainstream role-defining skills as "required" even when an incomplete job description
  omits them. Mark optional, adjacent, or nice-to-have capabilities as "preferred".

MATCH RULES
- "strong": the resume explicitly demonstrates the requirement or a clear semantic equivalent.
- "partial": related or transferable evidence exists, but the full requirement is not established.
- "missing": no defensible evidence appears.
- Never infer experience, skills, degrees, years, or achievements that are not present.
- Evidence must come from the resume. Leave evidence empty when missing.
- NUANCED RECRUITER MINDSET FOR FRESHERS: If the target role is entry-level/fresher or the candidate is obviously a student/graduate with no corporate timeline, do not evaluate experience layout strictly as "missing" if they have built rich technical side projects. Treat complex project building as a practical substitute for formal professional experience and grant a "partial" match for experience if their project execution covers core technical needs.

ATS TERM RULES
- Include only meaningful search phrases a recruiter could deliberately filter for:
  technologies, methods, certifications, regulated/domain terms, or specific role capabilities.
- Prefer multi-word phrases when they carry more meaning.
- Never include the employer/company name, generic nouns, generic verbs, culture words,
  locations, benefits, or recruitment prose.
- A term may be a semantic match even if the resume uses a synonym rather than the exact wording.

ASSESSMENTS
- Evaluate project relevance, experience alignment, and education alignment from evidence.
- Use not_applicable when the job does not meaningfully require that category.
- Strengths, weaknesses, and suggestions must be concise, factual, and tied to the comparison.
`;
}

async function getSemanticComparison(resumeText, role, jobDescription) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini is not configured. Add VITE_GEMINI_API_KEY to the environment.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = buildSemanticPrompt(resumeText, role, jobDescription);

  try {
    const { response, usedModel } = await requestSemanticComparison(ai, prompt);

    if (!response.text) throw new Error("Gemini returned an empty analysis.");
    const parsed = JSON.parse(response.text);
    parsed.usedModel = usedModel; 
    return parsed;
  } catch (error) {
    console.error("Gemini semantic analysis failed:", error);
    throw new Error(
      "Gemini could not analyze this resume right now. Check the API key or quota and try again.",
      { cause: error },
    );
  }
}

export async function analyzeResume(resumeText, role, jobDescription) {
  const comparison = await getSemanticComparison(resumeText, role, jobDescription);
  return buildDeterministicAnalysis(comparison, resumeText, role);
}