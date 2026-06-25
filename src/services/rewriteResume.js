import { GoogleGenAI } from "@google/genai";

export async function rewriteResume(resumeText, role, analysis) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) throw new Error("Gemini API key is not configured.");

  const ai = new GoogleGenAI({ apiKey });
  const prompt = `
You are a meticulous resume editor. Improve the resume below for the target role without
inventing, removing, or changing any facts.

TARGET ROLE
${role}

ORIGINAL RESUME
${resumeText}

KNOWN GAPS
${analysis.weaknesses.join("\n")}

SAFE EDITING RULES
- Preserve the candidate's real name, contact details, dates, employers, education, projects,
  certifications, technologies, and achievements.
- Never add a skill, metric, title, employer, degree, project, or result that is not in the original.
- Keep the same sections and overall order.
- Improve clarity, action verbs, relevance, and ATS readability.
- Do not use placeholders, notes, explanations, markdown fences, or introductory commentary.
- Return only the complete rewritten resume, beginning with the candidate's actual name.
`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      temperature: 0,
      topP: 0.1,
      candidateCount: 1,
      maxOutputTokens: 8192,
    },
  });

  const content = response.text?.replace(/```(?:text|markdown)?/gi, "").replace(/```/g, "").trim();
  if (!content) throw new Error("The rewrite service returned an empty response.");
  return content;
}
