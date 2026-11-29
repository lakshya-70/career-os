"use client";

import { useEffect } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/[0.08] text-red-300">
        <TriangleAlert className="h-6 w-6" />
      </span>
      <h1 className="mt-5 font-display text-2xl font-semibold text-white">
        Something went sideways.
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
        An unexpected error interrupted this page. Your saved profile, roadmap and progress are
        safe — try loading it again.
      </p>
      {error.digest ? (
        <p className="mt-3 rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-500">
          Error ID: {error.digest}
        </p>
      ) : null}
      <div className="mt-6 flex gap-2">
        <Button onClick={reset}>
          <RefreshCw className="h-4 w-4" />
          Try again
        </Button>
        <Button variant="outline" onClick={() => window.location.assign("/")}>
          Back home
        </Button>
      </div>
    </div>
  );
}
