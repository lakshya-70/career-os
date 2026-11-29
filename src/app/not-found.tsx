import Link from "next/link";
import { Compass } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="border-b border-white/[0.06] px-6 py-5">
        <Logo />
      </div>
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-brand-500/20 bg-brand-500/[0.08] text-brand-400">
          <Compass className="h-7 w-7" />
        </span>
        <p className="mt-6 font-display text-sm font-semibold uppercase tracking-[0.2em] text-brand-400">
          404
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white">
          This page took a different career path.
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
          The page you are looking for does not exist. Head back to your dashboard or start a new
          career plan.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Button asChild>
            <Link href="/dashboard">Go to dashboard</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Back home</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
