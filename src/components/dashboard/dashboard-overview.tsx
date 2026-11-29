"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CircleDashed,
  FolderGit2,
  Route,
  Sparkles,
  Target,
  TrendingUp,
  TriangleAlert,
} from "lucide-react";
import { useWorkspace } from "@/components/dashboard/workspace-provider";
import { MilestoneItem } from "@/components/dashboard/milestone-item";
import { ReadinessRing, StatCard } from "@/components/dashboard/stat-card";
import { SourceBadge } from "@/components/dashboard/source-badge";
import { SkillRadar, CoverageBars } from "@/components/dashboard/skill-radar";
import { RegeneratePlanButton } from "@/components/dashboard/regenerate-plan-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { overallReadiness } from "@/lib/insights";
import { cn, firstSentences } from "@/lib/utils";

const LEVEL_STYLES: Record<string, string> = {
  Beginner: "text-emerald-300 border-emerald-500/20 bg-emerald-500/10",
  Intermediate: "text-brand-300 border-brand-500/20 bg-brand-500/10",
  Advanced: "text-sky-300 border-sky-500/20 bg-sky-500/10",
};

export function DashboardOverview() {
  const { workspace, toggleMilestone } = useWorkspace();
  const { profile, analysis: analysisRecord, roadmap, projects, progress, sources } = workspace;
  const analysis = analysisRecord?.analysis ?? null;

  if (!profile) return null;

  const milestones = roadmap?.milestones ?? [];
  const completed = milestones.filter((milestone) => progress[milestone.id]).length;
  const total = milestones.length;
  const readiness = analysis ? overallReadiness(analysis, profile.target_role) : 0;
  const firstName = profile.full_name.split(" ")[0] || "there";
  const nextMilestones = milestones.filter((milestone) => !progress[milestone.id]).slice(0, 2);

  if (!analysis || !roadmap) {
    return (
      <div className="space-y-6">
        <Card className="border-brand-500/20 bg-gradient-to-br from-brand-500/[0.07] to-transparent">
          <CardContent className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400">
                <TriangleAlert className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-lg font-semibold text-white">
                  Your profile is saved, but your plan is incomplete
                </h2>
                <p className="mt-1 max-w-xl text-sm text-slate-400">
                  This can happen if generation was interrupted. Re-run it to create your skill
                  gap analysis, roadmap and projects.
                </p>
              </div>
            </div>
            <RegeneratePlanButton label="Generate my plan" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden border-brand-500/20 bg-gradient-to-br from-ink-700/90 via-ink-800 to-ink-900">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-brand-500/15 blur-3xl" />
        <div className="relative flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-400">
                Welcome back, {firstName}
              </p>
              <SourceBadge source={sources.roadmap} />
            </div>
            <h2 className="mt-2.5 max-w-2xl font-display text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl">
              You&apos;re <span className="text-gradient-brand">{readiness}%</span> core-ready as a{" "}
              {profile.target_role}.
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-400">
              {firstSentences(analysis.identified_gap, 2)}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button asChild>
                <Link href="/dashboard/roadmap">
                  {completed > 0 ? "Continue roadmap" : "Start roadmap"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/skills">View skill gap</Link>
              </Button>
            </div>
          </div>
          <ReadinessRing value={readiness} label="core ready" />
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={TrendingUp}
          label="Core readiness"
          value={`${readiness}%`}
          hint="Core skills in place vs required"
        />
        <StatCard
          icon={Target}
          label="Skills in place"
          value={analysis.existing_skills.length}
          hint={`${analysis.must_learn.length} core gaps left`}
        />
        <StatCard
          icon={Route}
          label="Milestones done"
          value={`${completed}/${total}`}
          hint={total > 0 ? `${Math.round((completed / total) * 100)}% of roadmap` : "No roadmap yet"}
        />
        <StatCard
          icon={FolderGit2}
          label="Projects ready"
          value={projects.length}
          hint="Portfolio recommendations"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="flex-row items-start justify-between space-y-0 pb-2">
            <div>
              <CardTitle>Where you stand vs what you need</CardTitle>
              <p className="mt-1 text-xs text-slate-500">
                Role-benchmark coverage for {profile.target_role}
              </p>
            </div>
            <Badge variant="secondary" className="hidden sm:inline-flex">
              Live
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <SkillRadar
                analysis={analysis}
                targetRole={profile.target_role}
                completedMilestones={completed}
                totalMilestones={total}
                className="w-full sm:w-1/2"
              />
              <div className="w-full sm:w-1/2">
                <CoverageBars
                  analysis={analysis}
                  targetRole={profile.target_role}
                  completedMilestones={completed}
                  totalMilestones={total}
                />
                <Link
                  href="/dashboard/skills"
                  className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-brand-400 transition-colors hover:text-brand-300"
                >
                  See the full gap analysis
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-start justify-between space-y-0 pb-2">
            <div>
              <CardTitle>Next up</CardTitle>
              <p className="mt-1 text-xs text-slate-500">
                {nextMilestones.length > 0
                  ? "The two closest milestones"
                  : "Everything on your roadmap is complete"}
              </p>
            </div>
            <CircleDashed className="h-4 w-4 text-slate-600" />
          </CardHeader>
          <CardContent className="space-y-3">
            {nextMilestones.length > 0 ? (
              nextMilestones.map((milestone) => (
                <MilestoneItem
                  key={milestone.id}
                  milestone={milestone}
                  completed={false}
                  onToggle={(value) => toggleMilestone(milestone.id, value)}
                />
              ))
            ) : (
              <div className="flex flex-col items-center gap-2 py-6 text-center">
                <CheckCircle2 className="h-8 w-8 text-emerald-400" />
                <p className="text-sm font-medium text-slate-200">Roadmap complete</p>
                <p className="text-xs text-slate-500">
                  Time to polish your projects and start applying.
                </p>
              </div>
            )}
            <Button asChild variant="ghost" size="sm" className="w-full">
              <Link href="/dashboard/roadmap">
                Open full roadmap
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-start justify-between space-y-0 pb-2">
          <div>
            <CardTitle>Recommended projects</CardTitle>
            <p className="mt-1 text-xs text-slate-500">
              Build these to prove your new skills to hiring managers
            </p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/projects">
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {projects.map((project) => (
            <Link
              key={project.title}
              href="/dashboard/projects"
              className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.01] p-3 transition-colors hover:border-brand-500/25 hover:bg-white/[0.03]"
            >
              <span
                className={cn(
                  "shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-medium",
                  LEVEL_STYLES[project.level],
                )}
              >
                {project.level}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-200">{project.title}</p>
                <p className="truncate text-[11px] text-slate-500">
                  {project.tech_stack.slice(0, 3).join(" · ")}
                </p>
              </div>
              <span className="hidden shrink-0 text-[11px] text-slate-500 sm:block">
                ~{project.estimated_hours}h
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-600" />
            </Link>
          ))}
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
        <Sparkles className="h-3.5 w-3.5 text-brand-500/60" />
        Plan sources:
        <SourceBadge source={sources.analysis} />
        <SourceBadge source={sources.roadmap} />
        <SourceBadge source={sources.projects} />
      </div>
    </div>
  );
}
