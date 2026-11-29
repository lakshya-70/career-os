"use client";

import { CheckCircle2, Flame, Layers, Lightbulb, Sparkles, Star, Target } from "lucide-react";
import { useWorkspace } from "@/components/dashboard/workspace-provider";
import { CoverageBars, SkillRadar } from "@/components/dashboard/skill-radar";
import { RegeneratePlanButton } from "@/components/dashboard/regenerate-plan-button";
import { SourceBadge } from "@/components/dashboard/source-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SkillAnalysis } from "@/lib/types";
import { cn } from "@/lib/utils";

const TIERS: {
  key: keyof Pick<SkillAnalysis, "must_learn" | "should_learn" | "can_learn">;
  title: string;
  description: string;
  icon: typeof Flame;
  badge: "default" | "warning" | "secondary";
  accent: string;
  bullet: string;
}[] = [
  {
    key: "must_learn",
    title: "Must learn",
    description: "Core requirements that appear in almost every job description for your role.",
    icon: Flame,
    badge: "default",
    accent: "border-brand-500/25 bg-gradient-to-b from-brand-500/[0.08] to-transparent",
    bullet: "border-brand-500/30 bg-brand-500/15 text-brand-300",
  },
  {
    key: "should_learn",
    title: "Should learn",
    description: "Secondary skills that separate shortlisted candidates from the rest.",
    icon: Layers,
    badge: "warning",
    accent: "border-amber-500/20 bg-gradient-to-b from-amber-500/[0.06] to-transparent",
    bullet: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  },
  {
    key: "can_learn",
    title: "Can learn",
    description: "Bonus skills that add leverage once the essentials are solid.",
    icon: Star,
    badge: "secondary",
    accent: "border-white/[0.07] bg-gradient-to-b from-white/[0.03] to-transparent",
    bullet: "border-white/15 bg-white/5 text-slate-300",
  },
];

export function SkillsView() {
  const { workspace } = useWorkspace();
  const { analysis: analysisRecord, roadmap, progress, profile, sources } = workspace;
  const analysis = analysisRecord?.analysis ?? null;

  if (!analysis || !profile) {
    return (
      <EmptyState
        icon={Target}
        title="No skill analysis yet"
        description="Generate your plan to see exactly which skills you already have, which ones are missing, and what to prioritise first."
        action={<RegeneratePlanButton label="Analyse my skills" />}
      />
    );
  }

  const milestones = roadmap?.milestones ?? [];
  const completed = milestones.filter((milestone) => progress[milestone.id]).length;
  const total = milestones.length;
  const totalGaps =
    analysis.must_learn.length + analysis.should_learn.length + analysis.can_learn.length;

  return (
    <div className="space-y-6">
      <Card className="border-white/[0.07]">
        <CardContent className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="gap-1.5">
                  <Target className="h-3 w-3" />
                  {profile.target_role}
                </Badge>
                <SourceBadge source={sources.analysis} />
              </div>
              <h2 className="mt-3 font-display text-xl font-semibold text-white sm:text-2xl">
                Your skill gap, decoded
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {analysis.existing_skills.length} skills in place · {totalGaps} learning targets
              </p>
            </div>
            <RegeneratePlanButton size="sm" variant="outline" label="Re-run analysis" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[340px_1fr]">
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.01] p-3">
              <SkillRadar
                analysis={analysis}
                targetRole={profile.target_role}
                completedMilestones={completed}
                totalMilestones={total}
              />
            </div>

            <div className="flex flex-col justify-between gap-5">
              <div className="rounded-2xl border border-brand-500/15 bg-brand-500/[0.05] p-4">
                <div className="flex items-center gap-2 text-brand-300">
                  <Lightbulb className="h-4 w-4" />
                  <p className="text-xs font-semibold uppercase tracking-wider">Main blind spot</p>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {analysis.identified_gap}
                </p>
              </div>
              <CoverageBars
                analysis={analysis}
                targetRole={profile.target_role}
                completedMilestones={completed}
                totalMilestones={total}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div>
              <CardTitle>Where you stand</CardTitle>
              <p className="mt-0.5 text-xs text-slate-500">
                Skills you already bring to the role
              </p>
            </div>
          </div>
          <Badge variant="success">{analysis.existing_skills.length} skills</Badge>
        </CardHeader>
        <CardContent>
          {analysis.existing_skills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {analysis.existing_skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-emerald-500/20 bg-emerald-500/[0.08] px-3 py-1 text-xs text-emerald-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No directly matching skills yet — that just means every win from here is new ground.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        {TIERS.map((tier) => {
          const skills = analysis[tier.key];
          return (
            <Card key={tier.key} className={cn("flex flex-col", tier.accent)}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03]">
                    <tier.icon className="h-4 w-4 text-slate-200" />
                  </span>
                  <Badge variant={tier.badge}>{skills.length}</Badge>
                </div>
                <CardTitle className="mt-2">{tier.title}</CardTitle>
                <p className="text-xs leading-relaxed text-slate-500">{tier.description}</p>
              </CardHeader>
              <CardContent className="flex-1">
                {skills.length > 0 ? (
                  <ol className="space-y-2.5">
                    {skills.map((skill, index) => (
                      <li key={skill} className="flex items-start gap-2.5">
                        <span
                          className={cn(
                            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold",
                            tier.bullet,
                          )}
                        >
                          {index + 1}
                        </span>
                        <span className="text-sm leading-snug text-slate-300">{skill}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <div className="flex items-center gap-2 rounded-lg border border-emerald-500/15 bg-emerald-500/[0.06] p-3 text-xs text-emerald-200">
                    <Sparkles className="h-3.5 w-3.5" />
                    You already cover this tier.
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <p className="text-center text-xs text-slate-600">
        Skill gaps are benchmarked against real role expectations. Re-run the analysis whenever your
        skills or target role change.
      </p>
    </div>
  );
}
