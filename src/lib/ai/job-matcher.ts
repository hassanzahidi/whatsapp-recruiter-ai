import type { JobMatchResult } from "./types";

type JobLike = {
  requiredSkills: string[];
  description: string;
  title: string;
};

type CandidateLike = {
  skills: { name: string }[];
  summary?: string | null;
};

/**
 * Placeholder scoring: Jaccard-like overlap on skills + static explanation.
 * Replace with embeddings / LLM scoring in production.
 */
export async function matchCandidateToJob(
  job: JobLike,
  candidate: CandidateLike
): Promise<JobMatchResult> {
  const req = new Set(job.requiredSkills.map((s) => s.toLowerCase()));
  const have = new Set(candidate.skills.map((s) => s.name.toLowerCase()));
  const overlap = [...req].filter((s) => have.has(s));
  const missing = [...req].filter((s) => !have.has(s));
  const union = new Set([...req, ...have]);
  const score =
    union.size === 0 ? 50 : Math.round((overlap.length / union.size) * 100);

  const strengths =
    overlap.length > 0
      ? overlap.slice(0, 5).map((s) => `Strong match on ${s}`)
      : ["Transferable background; verify in interview"];

  return {
    score: Math.min(99, Math.max(20, score)),
    summary: `Candidate aligned with ${overlap.length}/${req.size} required skills for ${job.title}.`,
    strengths,
    missingSkills: missing.slice(0, 8),
    fitExplanation:
      missing.length === 0
        ? "Skill coverage meets the job description. Proceed to screening."
        : `Gaps: ${missing.slice(0, 3).join(", ")}. Consider upskilling or role adjustment.`,
  };
}
