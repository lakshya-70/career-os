"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, FolderGit2, Rocket, Sparkles, Sprout, Trophy } from "lucide-react";
import { useWorkspace } from "@/components/dashboard/workspace-provider";
import { RegeneratePlanButton } from "@/components/dashboard/regenerate-plan-button";
import { SourceBadge } from "@/components/dashboard/source-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ProjectLevel } from "@/lib/types";
import { cn } from "@/lib/utils";

const LEVEL_CONFIG: Record<
  ProjectLevel,
  { icon: typeof Sprout; badge: "success" | "default" | "secondary"; accent: string; chip: string }
> = {
  Beginner: {
    icon: Sprout,
    badge: "success",
    accent: "border-emerald-500/20 bg-gradient-to-b from-emerald-500/[0.06] to-transparent",
    chip: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
  },
  Intermediate: {
    icon: Rocket,
    badge: "default",
    accent: "border-brand-500/25 bg-gradient-to-b from-brand-500/[0.08] to-transparent",
    chip: "border-brand-500/20 bg-brand-500/10 text-brand-300",
  },
  Advanced: {
    icon: Trophy,
    badge: "secondary",
    accent: "border-sky-500/20 bg-gradient-to-b from-sky-500/[0.06] to-transparent",
    chip: "border-sky-500/20 bg-sky-500/10 text-sky-300",
  },
};

const ORDER: ProjectLevel[] = ["Beginner", "Intermediate", "Advanced"];

export function ProjectsView() {
  const { workspace } = useWorkspace();
  const { projects, profile, sources } = workspace;

  if (!profile) return null;

  if (projects.length === 0) {
    return (
      <EmptyState
        icon={FolderGit2}
        title="No project recommendations yet"
        description="Generate your plan to get three levelled portfolio projects that close your specific skill gaps."
        action={<RegeneratePlanButton label="Recommend projects" />}
      />
    );
  }

  const sorted = [...projects].sort(
    (a, b) => ORDER.indexOf(a.level) - ORDER.indexOf(b.level),
  );

  return (
    <div className="space-y-6">
      <Card className="border-white/[0.07]">
        <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="gap-1.5">
                <FolderGit2 className="h-3 w-3" />
                {profile.target_role}
              </Badge>
              <SourceBadge source={sources.projects} />
            </div>
            <h2 className="mt-3 font-display text-xl font-semibold text-white sm:text-2xl">
              Three projects that make you hireable
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-400">
              Build in order. Each one targets gaps from your analysis and produces a public
              artifact you can link on your resume.
            </p>
          </div>
          <RegeneratePlanButton size="sm" variant="outline" label="New projects" />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        {sorted.map((project) => {
          const config = LEVEL_CONFIG[project.level];
          const Icon = config.icon;
          return (
            <Card key={`${project.level}-${project.title}`} className={cn("flex flex-col", config.accent)}>
              <CardContent className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={config.badge} className="gap-1.5">
                    <Icon className="h-3 w-3" />
                    {project.level}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                    <Clock className="h-3 w-3" />~{project.estimated_hours}h
                  </span>
                </div>

                <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-white">
                  {project.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {project.description}
                </p>

                <div className="mt-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Tech stack
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {project.tech_stack.map((tech) => (
                      <span
                        key={tech}
                        className={cn(
                          "rounded-md border px-2 py-0.5 text-[10px] font-medium",
                          config.chip,
                        )}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    What it proves
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {project.outcomes.map((outcome) => (
                      <li key={outcome} className="flex items-start gap-2 text-xs text-slate-400">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500/80" />
                        {outcome}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border-brand-500/15 bg-brand-500/[0.04]">
        <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-brand-400" />
            <div>
              <p className="text-sm font-medium text-slate-100">
                Ship first, collect certificates later.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                For each project: deploy it, write a README with trade-offs, and prepare a 90-second
                story about what broke and how you fixed it.
              </p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="shrink-0">
            <Link href="/dashboard/roadmap">
              See roadmap
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
