import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  CircleDashed,
  Clock,
  FolderGit2,
  Gauge,
  Route,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { SiteHeader } from "@/components/landing/site-header";
import { ReadinessRing } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const FEATURES = [
  {
    icon: Target,
    title: "Skill-gap analysis",
    description:
      "Your current skills mapped against real role expectations — split into must-learn, should-learn and bonus.",
  },
  {
    icon: Route,
    title: "Week-by-week roadmap",
    description:
      "A sequenced plan built around your available hours and timeline, not a generic 12-week syllabus.",
  },
  {
    icon: FolderGit2,
    title: "Portfolio projects",
    description:
      "Three levelled projects that close your specific gaps and give you something public to show.",
  },
  {
    icon: CheckCircle2,
    title: "Progress that persists",
    description:
      "Check off milestones as you ship. Every completion is saved to your account and reflected in your readiness.",
  },
  {
    icon: BarChart3,
    title: "Where I stand vs what I need",
    description:
      "A radar and coverage bars that make the gap obvious — and show it closing as you progress.",
  },
  {
    icon: Sparkles,
    title: "Bring your own AI",
    description:
      "OpenAI or Google Gemini behind a secure server route. No keys in the browser, graceful fallback built in.",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Tell us where you are",
    description:
      "Education, current skills, interests, target role, weekly hours and your timeline. Three minutes, no resume upload.",
  },
  {
    number: "02",
    title: "AI maps the gap",
    description:
      "A strict-JSON analysis identifies what you already have, what is non-negotiable, and the blind spots costing you interviews.",
  },
  {
    number: "03",
    title: "Execute the plan",
    description:
      "Work the roadmap, build the projects, and watch your readiness score move. Progress saves automatically.",
  },
];

const ROLES = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Analyst",
  "Data Scientist",
  "ML Engineer",
  "DevOps Engineer",
  "Mobile Developer",
  "UI/UX Designer",
  "Product Manager",
  "Cybersecurity Analyst",
  "AI Engineer",
];

function PreviewRoadmapRow({
  weeks,
  focus,
  done,
}: {
  weeks: string;
  focus: string;
  done: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-2">
      <span
        className={
          done
            ? "flex h-4 w-4 items-center justify-center rounded border border-brand-500 bg-brand-500 text-ink-900"
            : "flex h-4 w-4 items-center justify-center rounded border border-white/20 text-transparent"
        }
      >
        <Check className="h-3 w-3" strokeWidth={3} />
      </span>
      <div className="min-w-0 flex-1">
        <p className={done ? "truncate text-[11px] text-slate-400" : "truncate text-[11px] text-slate-200"}>
          {focus}
        </p>
        <p className="text-[9px] text-slate-600">{weeks}</p>
      </div>
      {done ? (
        <span className="text-[9px] font-medium text-emerald-400">Done</span>
      ) : (
        <CircleDashed className="h-3 w-3 text-slate-600" />
      )}
    </div>
  );
}

function DashboardPreview() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-brand-500/10 blur-3xl" />
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-ink-800/90 shadow-2xl shadow-black/50">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
          <div className="flex gap-1.5">
            <span className="h-2 w-2 rounded-full bg-red-400/70" />
            <span className="h-2 w-2 rounded-full bg-amber-400/70" />
            <span className="h-2 w-2 rounded-full bg-emerald-400/70" />
          </div>
          <span className="text-[9px] text-slate-600">career-os.app/dashboard</span>
          <Sparkles className="h-3 w-3 text-brand-400" />
        </div>

        <div className="space-y-4 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-wider text-brand-400">
                Target role
              </p>
              <p className="mt-0.5 text-sm font-semibold text-white">Frontend Developer</p>
              <p className="mt-0.5 text-[10px] text-slate-500">10 hrs/week · 12 weeks</p>
            </div>
            <ReadinessRing value={62} size={78} label="ready" />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Core", value: 58 },
              { label: "Secondary", value: 34 },
              { label: "Roadmap", value: 45 },
            ].map((item) => (
              <div key={item.label} className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2">
                <p className="text-[8px] uppercase tracking-wider text-slate-500">{item.label}</p>
                <p className="mt-0.5 text-xs font-semibold text-slate-100">{item.value}%</p>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-400"
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                This week
              </p>
              <span className="text-[9px] text-brand-400">2 / 5 done</span>
            </div>
            <PreviewRoadmapRow weeks="Week 1-2" focus="React fundamentals" done />
            <PreviewRoadmapRow weeks="Week 3-4" focus="TypeScript + testing" done={false} />
            <PreviewRoadmapRow weeks="Week 5-6" focus="Ship portfolio project" done={false} />
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-brand-500/20 bg-brand-500/[0.06] px-2.5 py-2">
            <Zap className="h-3.5 w-3.5 shrink-0 text-brand-400" />
            <p className="text-[9px] leading-relaxed text-brand-100/80">
              Blind spot: state management and testing. Prioritise React + Jest next.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main>
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-grid-faint [background-size:48px_48px] opacity-30" />
          <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[28rem] w-[42rem] -translate-x-1/2 rounded-full bg-brand-500/[0.09] blur-3xl" />

          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.1fr_1fr] lg:pb-24 lg:pt-24">
            <div className="animate-fade-up">
              <Badge variant="default" className="gap-1.5 px-3 py-1">
                <Sparkles className="h-3 w-3" />
                AI-powered career development
              </Badge>

              <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
                Turn a target role into a{" "}
                <span className="text-gradient-brand">week-by-week plan.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400">
                Career OS analyses your skills against real role expectations, then builds a
                personalised roadmap, portfolio projects and a progress tracker. No more guessing
                what to learn next.
              </p>

              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                <Button asChild size="lg">
                  <Link href="/signup">
                    Build my roadmap
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/login">I already have an account</Link>
                </Button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500/80" />
                  Free to try
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500/80" />
                  Supabase-secured auth
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500/80" />
                  OpenAI or Gemini
                </span>
              </div>
            </div>

            <div className="animate-fade-up animate-delay-200">
              <DashboardPreview />
            </div>
          </div>
        </section>

        <section className="border-y border-white/[0.06] bg-ink-900/40">
          <div className="mx-auto grid max-w-6xl grid-cols-2 divide-white/[0.06] px-4 sm:grid-cols-4 sm:divide-x sm:px-6">
            {[
              { value: "10–30s", label: "to a full plan" },
              { value: "3", label: "portfolio projects" },
              { value: "1", label: "clear next step" },
              { value: "0", label: "guesswork" },
            ].map((stat) => (
              <div key={stat.label} className="px-2 py-6 text-center sm:py-7">
                <p className="font-display text-2xl font-semibold text-white sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-wider text-slate-500">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-400">
              Everything in one workspace
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              A career plan you can actually execute.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Most platforms stop at “learn React”. Career OS tells you what to learn, in what
              order, how long it should take, and what to build to prove it.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <Card key={feature.title} className="group transition-colors hover:border-brand-500/25">
                <CardContent className="p-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-500/15 bg-brand-500/[0.08] text-brand-400">
                    <feature.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-base font-semibold text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="border-y border-white/[0.06] bg-ink-900/40">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-400">
                  How it works
                </p>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  From “I don&apos;t know where to start” to a shipped portfolio.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  Built for students, career switchers and early-career developers who need signal,
                  not another content library.
                </p>
                <Button asChild className="mt-6" variant="outline">
                  <Link href="/signup">
                    Start with your target role
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <div className="space-y-3">
                {STEPS.map((step) => (
                  <div
                    key={step.number}
                    className="flex gap-4 rounded-2xl border border-white/[0.06] bg-ink-800/50 p-5"
                  >
                    <span className="font-display text-sm font-semibold text-brand-400">
                      {step.number}
                    </span>
                    <div>
                      <h3 className="font-display text-base font-semibold text-white">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="roles" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-brand-500/20 bg-brand-500/[0.08] text-brand-400">
              <Gauge className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-white">
              Built for the role you actually want.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400">
              Every plan is generated for your specific target — with fallback benchmarks for 12
              role families, from frontend to cybersecurity.
            </p>
            <div className="mt-7 flex max-w-3xl flex-wrap justify-center gap-2">
              {ROLES.map((role) => (
                <span
                  key={role}
                  className="rounded-full border border-white/[0.08] bg-white/[0.02] px-3.5 py-1.5 text-xs text-slate-400"
                >
                  {role}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
          <div className="relative overflow-hidden rounded-3xl border border-brand-500/20 bg-gradient-to-br from-brand-500/[0.12] via-ink-800 to-ink-900 px-6 py-12 text-center sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-brand-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-brand-500/10 blur-3xl" />
            <div className="relative">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">
                Your next 12 weeks
              </p>
              <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
                Stop collecting tutorials. Start closing the gap.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-400">
                Generate your skill-gap analysis, roadmap and projects in under a minute. Adjust
                anything later from your profile.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
                <Button asChild size="lg">
                  <Link href="/signup">
                    Create my free plan
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/login">Sign in</Link>
                </Button>
              </div>
              <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                No credit card. No resume upload. Just your target role.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.06] bg-ink-900/50">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <Logo />
            <p className="max-w-xs text-xs leading-relaxed text-slate-500">
              AI-powered career development: skill gaps, roadmaps and portfolio projects for your
              next role.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
            <a href="#features" className="transition-colors hover:text-slate-300">
              Features
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-slate-300">
              How it works
            </a>
            <Link href="/login" className="transition-colors hover:text-slate-300">
              Sign in
            </Link>
            <Link href="/signup" className="transition-colors hover:text-slate-300">
              Get started
            </Link>
          </div>
        </div>
        <div className="border-t border-white/[0.04]">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 text-[10px] text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <span>© {new Date().getFullYear()} Career OS. Built for a 24-hour hackathon.</span>
            <span>Next.js · Supabase · Tailwind · OpenAI / Gemini</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
