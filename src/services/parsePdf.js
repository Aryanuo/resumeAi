import mammoth from "mammoth";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const MAX_FILE_SIZE = 10 * 1024 * 1024;

async function extractPdfText(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    pages.push(content.items.map((item) => item.str).join(" "));
  }

  return pages.join("\n");
}

async function extractDocxText(file) {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

export async function extractResumeText(file) {
  if (!file) throw new Error("Choose a resume to continue.");
  if (file.size > MAX_FILE_SIZE) throw new Error("Resume files must be 10 MB or smaller.");

  const extension = file.name.split(".").pop()?.toLowerCase();
  let text;

  if (extension === "pdf") {
    text = await extractPdfText(file);
  } else if (extension === "docx") {
    text = await extractDocxText(file);
  } else if (extension === "txt") {
    text = await file.text();
  } else {
    throw new Error("Upload a PDF, DOCX, or TXT resume.");
  }

  const cleaned = text.split("\u0000").join("").replace(/[ \t]+/g, " ").trim();
  if (cleaned.length < 80) {
    throw new Error("We could not read enough text from this file. Try a text-based PDF, DOCX, or TXT file.");
  }

  return cleaned;
}

export { extractPdfText };
