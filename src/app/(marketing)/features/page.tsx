import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";

const items = [
  "WhatsApp Cloud API webhook ingestion (placeholder ready)",
  "Resume storage with file URL and raw text",
  "Heuristic resume parser — swap for LLM in production",
  "Job–candidate match scoring with strengths and gaps",
  "Pipeline statuses: New → Hired",
  "Filters by job, city, experience, skills, salary, AI score",
  "Export shortlist to CSV (Excel-friendly)",
  "Team roles: Super Admin, Company Admin, Recruiter",
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Features</h1>
      <p className="mt-2 text-muted-foreground">
        Everything you need to run high-volume WhatsApp recruiting in one app.
      </p>
      <Card className="mt-10">
        <CardHeader>
          <CardTitle>Platform capabilities</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {items.map((t) => (
              <li key={t} className="flex gap-3 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                {t}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
