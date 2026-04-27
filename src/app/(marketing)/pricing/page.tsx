import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

const tiers = [
  {
    name: "Starter",
    price: "$49",
    desc: "Small teams, one WhatsApp number.",
    features: ["Up to 3 jobs", "500 inbound messages / mo", "CSV export"],
  },
  {
    name: "Growth",
    price: "$149",
    desc: "Scaling agencies and in-house TA.",
    features: ["Unlimited jobs", "AI match credits", "Analytics dashboard"],
    highlight: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    desc: "SSO, SLA, and dedicated support.",
    features: ["Custom integrations", "Audit logs", "Super admin tools"],
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Pricing</h1>
        <p className="mt-2 text-muted-foreground">
          Simple tiers. Demo seed data works without a paid plan.
        </p>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {tiers.map((t) => (
          <Card
            key={t.name}
            className={t.highlight ? "border-primary shadow-md" : ""}
          >
            <CardHeader>
              <CardTitle>{t.name}</CardTitle>
              <CardDescription>{t.desc}</CardDescription>
              <p className="pt-2 text-3xl font-bold">{t.price}</p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {t.features.map((f) => (
                  <li key={f}>• {f}</li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button className="w-full" variant={t.highlight ? "default" : "outline"} asChild>
                <Link href="/signup">Get started</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
