import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, BarChart3, MessageSquare, Sparkles } from "lucide-react";

export default function HomePage() {
  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-sm font-medium uppercase tracking-wide text-primary">
            Recruiting on WhatsApp, powered by AI
          </p>
          <h1 className="text-balance text-4xl font-bold tracking-tight md:text-5xl">
            Collect resumes from WhatsApp into one hiring command center
          </h1>
          <p className="mt-6 text-lg text-muted-foreground">
            Parse candidates automatically, score fit against jobs, and move
            people through your pipeline — without another inbox tab.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button size="lg" asChild>
              <Link href="/signup">
                Start free trial <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/features">See how it works</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="border-y bg-muted/30 py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <MessageSquare className="h-8 w-8 text-primary" />
              <CardTitle>WhatsApp inbox</CardTitle>
              <CardDescription>
                Resumes and messages land in a shared inbox tied to your jobs.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <Sparkles className="h-8 w-8 text-primary" />
              <CardTitle>AI parsing & match</CardTitle>
              <CardDescription>
                Structured profiles, skill gaps, and explainable match scores.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <BarChart3 className="h-8 w-8 text-primary" />
              <CardTitle>Analytics</CardTitle>
              <CardDescription>
                Funnel metrics, source quality, and recruiter productivity.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>
    </div>
  );
}
