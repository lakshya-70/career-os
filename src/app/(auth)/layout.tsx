import Link from "next/link";
import { ArrowLeft, Sparkles, Target, TrendingUp } from "lucide-react";
import { Logo } from "@/components/brand/logo";

const HIGHLIGHTS = [
  {
    icon: Target,
    title: "Know your real gap",
    description: "See exactly which skills hiring managers expect — and which ones you already have.",
  },
  {
    icon: TrendingUp,
    title: "Follow a week-by-week plan",
    description: "A roadmap built around your available hours, not someone else's timeline.",
  },
  {
    icon: Sparkles,
    title: "Prove it with projects",
    description: "Three portfolio projects, levelled from beginner to advanced, mapped to your role.",
  },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen lg:grid lg:grid-cols-[1.05fr_1fr]">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-grid-faint [background-size:44px_44px] opacity-40" />

      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-white/[0.06] bg-ink-900/40 p-10 lg:flex xl:p-14">
        <div className="pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-brand-500/10 blur-3xl" />
        <div className="relative">
          <Logo />
          <div className="mt-16 max-w-md space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-400">
              Career development, engineered
            </p>
            <h1 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-white">
              Stop guessing what to learn next.
            </h1>
            <p className="text-sm leading-relaxed text-slate-400">
              Career OS turns your target role into a clear skill-gap report, a realistic roadmap
              and portfolio projects that prove you can do the job.
            </p>
          </div>

          <ul className="mt-12 space-y-5">
            {HIGHLIGHTS.map((item) => (
              <li key={item.title} className="flex gap-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand-500/20 bg-brand-500/10 text-brand-400">
                  <item.icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-medium text-slate-100">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mt-12 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
          <p className="text-sm italic leading-relaxed text-slate-300">
            “I stopped collecting tutorials and started shipping. The roadmap told me what to
            ignore — that was the real value.”
          </p>
          <p className="mt-3 text-xs text-slate-500">
            Built for learners navigating their first or next tech role.
          </p>
        </div>
      </aside>

      <main className="flex min-h-screen flex-col px-6 py-8 sm:px-10">
        <div className="flex items-center justify-between lg:justify-end">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 transition-colors hover:text-slate-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to home
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </main>
    </div>
  );
}
