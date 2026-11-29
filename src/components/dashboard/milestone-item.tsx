"use client";

import * as React from "react";
import { CheckCircle2, Loader2, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import type { Milestone } from "@/lib/types";
import { cn } from "@/lib/utils";

export function MilestoneItem({
  milestone,
  completed,
  onToggle,
  index,
}: {
  milestone: Milestone;
  completed: boolean;
  onToggle: (completed: boolean) => Promise<void>;
  index?: number;
}) {
  const [pending, setPending] = React.useState(false);
  const [failed, setFailed] = React.useState(false);

  async function handleChange(next: boolean | "indeterminate") {
    if (next === "indeterminate" || pending) return;
    setPending(true);
    setFailed(false);
    try {
      await onToggle(next);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <div
      className={cn(
        "rounded-2xl border p-4 transition-colors sm:p-5",
        completed
          ? "border-emerald-500/20 bg-emerald-500/[0.03]"
          : "border-white/[0.06] bg-ink-800/50 hover:border-white/[0.12]",
      )}
    >
      <div className="flex gap-3.5">
        <div className="flex flex-col items-center gap-2">
          <Checkbox
            checked={completed}
            onCheckedChange={handleChange}
            disabled={pending}
            aria-label={
              completed
                ? `Mark ${milestone.learning_focus} as incomplete`
                : `Mark ${milestone.learning_focus} as complete`
            }
            className="mt-0.5"
          />
          {typeof index === "number" ? (
            <span className="text-[10px] font-semibold tabular-nums text-slate-600">
              {String(index + 1).padStart(2, "0")}
            </span>
          ) : null}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={completed ? "success" : "secondary"} className="text-[10px]">
              {milestone.timeline}
            </Badge>
            {completed ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-400">
                <CheckCircle2 className="h-3 w-3" />
                Done
              </span>
            ) : null}
            {pending ? (
              <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                <Loader2 className="h-3 w-3 animate-spin" />
                Saving
              </span>
            ) : null}
          </div>

          <h3
            className={cn(
              "mt-2 font-medium leading-snug",
              completed ? "text-slate-400" : "text-slate-100",
            )}
          >
            {milestone.learning_focus}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-400">
            {milestone.suggested_activity}
          </p>

          {milestone.deliverable ? (
            <p className="mt-2.5 flex items-start gap-1.5 text-xs text-slate-500">
              <Package className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500/80" />
              <span>
                <span className="text-slate-400">Deliverable:</span> {milestone.deliverable}
              </span>
            </p>
          ) : null}

          {milestone.skills.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {milestone.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border border-white/[0.07] bg-white/[0.02] px-2 py-0.5 text-[10px] text-slate-400"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : null}

          {failed ? (
            <p className="mt-2 text-[11px] text-red-300">
              Could not save your progress. Check your connection and try again.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
