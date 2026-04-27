import type { ParsedResume } from "./types";

/**
 * Placeholder: swap implementation for OpenAI / Anthropic / custom ML service.
 * Currently extracts minimal structure from plain text heuristically.
 */
export async function parseResumeFromText(rawText: string): Promise<ParsedResume> {
  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const skills: ParsedResume["skills"] = [];
  const skillLine = lines.find((l) => /skills?:/i.test(l));
  if (skillLine) {
    const part = skillLine.split(/:/i)[1] ?? "";
    part.split(/[,;|]/).forEach((s) => {
      const name = s.trim();
      if (name) skills.push({ name });
    });
  }

  return {
    fullName: lines[0] ?? "Unknown",
    email: rawText.match(/[\w.+-]+@[\w.-]+\.\w+/)?.[0],
    phone: rawText.match(/\+?\d[\d\s().-]{8,}/)?.[0],
    summary: lines.slice(0, 5).join(" "),
    skills: skills.length ? skills : [{ name: "General" }],
    experience: [],
    education: [],
  };
}
