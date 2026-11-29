"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CalendarRange, Clock, ListChecks, RotateCcw, Route, Sparkles } from "lucide-react";
import { useWorkspace } from "@/components/dashboard/workspace-provider";
import { MilestoneItem } from "@/components/dashboard/milestone-item";
import { RegeneratePlanButton } from "@/components/dashboard/regenerate-plan-button";
import { SourceBadge } from "@/components/dashboard/source-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export function RoadmapView() {
  const { workspace, toggleMilestone, resetAllProgress } = useWorkspace();
  const { roadmap, progress, profile, sources } = workspace;

  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [resetting, setResetting] = React.useState(false);
  const [resetError, setResetError] = React.useState<string | null>(null);

  if (!roadmap || !profile) {
    return (
      <EmptyState
        icon={Route}
        title="Your roadmap is not ready yet"
        description="Generate your plan to get a week-by-week roadmap tailored to your target role, available hours and timeline."
        action={<RegeneratePlanButton label="Generate my roadmap" />}
      />
    );
  }

  const milestones = roadmap.milestones;
  const completed = milestones.filter((milestone) => progress[milestone.id]).length;
  const total = milestones.length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  async function handleReset() {
    setResetting(true);
    setResetError(null);
    try {
      await resetAllProgress();
      setConfirmOpen(false);
    } catch (caught) {
      setResetError(
        caught instanceof Error ? caught.message : "Could not reset progress. Try again.",
      );
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden border-white/[0.07]">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand-500/10 blur-3xl" />
        <CardContent className="relative p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="gap-1.5">
              <Route className="h-3 w-3" />
              {profile.target_role}
            </Badge>
            <SourceBadge source={sources.roadmap} />
          </div>

          <h2 className="mt-3 max-w-3xl font-display text-xl font-semibold leading-snug text-white sm:text-2xl">
            {roadmap.summary}
          </h2>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-slate-400">
                {completed} of {total} milestones complete
              </span>
              <span className="font-semibold text-brand-300">{percent}%</span>
            </div>
            <Progress value={percent} className="h-2.5" />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                <CalendarRange className="h-3 w-3" /> Timeline
              </p>
              <p className="mt-1 text-sm font-medium text-slate-100">{roadmap.timeline_weeks} weeks</p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                <Clock className="h-3 w-3" /> Weekly time
              </p>
              <p className="mt-1 text-sm font-medium text-slate-100">{roadmap.weekly_hours} hrs</p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                <ListChecks className="h-3 w-3" /> Milestones
              </p>
              <p className="mt-1 text-sm font-medium text-slate-100">{total}</p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                <Sparkles className="h-3 w-3" /> Focus hours
              </p>
              <p className="mt-1 text-sm font-medium text-slate-100">
                ~{roadmap.weekly_hours * roadmap.timeline_weeks}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-4">
            <p className="text-xs text-slate-500">
              Check off each milestone as you finish it — progress saves automatically.
            </p>
            <div className="flex gap-2">
              {completed > 0 ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setResetError(null);
                    setConfirmOpen(true);
                  }}
                  className="text-slate-400"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset progress
                </Button>
              ) : null}
              <RegeneratePlanButton size="sm" variant="outline" />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {milestones.map((milestone, index) => (
          <MilestoneItem
            key={milestone.id}
            milestone={milestone}
            index={index}
            completed={Boolean(progress[milestone.id])}
            onToggle={(value) => toggleMilestone(milestone.id, value)}
          />
        ))}
      </div>

      {completed === total && total > 0 ? (
        <Card className="border-emerald-500/20 bg-emerald-500/[0.04]">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Roadmap complete — nice work.
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Now turn the milestones into proof: finish your projects and rehearse your story.
              </p>
            </div>
            <Button asChild>
              <Link href="/dashboard/projects">
                Open projects
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Reset all progress?"
        description="Every milestone will be marked incomplete. Your roadmap and projects stay exactly the same."
        confirmLabel="Reset progress"
        destructive
        onConfirm={handleReset}
        loading={resetting}
        error={resetError}
      />
    </div>
  );
}
