export type ParsedResume = {
  fullName: string;
  email?: string;
  phone?: string;
  summary?: string;
  skills: { name: string; level?: number }[];
  experience: {
    company: string;
    title: string;
    startYear?: number;
    endYear?: number;
    description?: string;
  }[];
  education: {
    institution: string;
    degree?: string;
    field?: string;
    year?: number;
  }[];
};

export type JobMatchResult = {
  score: number;
  summary: string;
  strengths: string[];
  missingSkills: string[];
  fitExplanation: string;
};
