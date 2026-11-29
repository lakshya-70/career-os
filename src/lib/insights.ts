import { detectRoleFamily, skillMatches } from "@/lib/skill-catalog";
import type { SkillAnalysis } from "@/lib/types";

export type CoverageAxis = {
  label: string;
  current: number;
  target: number;
};

function pct(part: number, total: number) {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((part / total) * 100));
}

/**
 * Role-benchmark coverage used by the radar and progress bars.
 * "Current" is measured against the canonical skill catalog for the role;
 * "target" is the role-ready benchmark for each axis.
 */
export function buildCoverage(
  analysis: SkillAnalysis,
  targetRole: string,
  completedMilestones: number,
  totalMilestones: number,
): CoverageAxis[] {
  const family = detectRoleFamily(targetRole);
  const owned = (list: string[]) =>
    list.filter((item) =>
      analysis.existing_skills.some((skill) => skillMatches(skill, item)),
    ).length;

  return [
    { label: "Core", current: pct(owned(family.must), family.must.length), target: 100 },
    { label: "Secondary", current: pct(owned(family.should), family.should.length), target: 80 },
    { label: "Bonus", current: pct(owned(family.can), family.can.length), target: 60 },
    {
      label: "Breadth",
      current: pct(
        analysis.existing_skills.length,
        Math.max(family.must.length + family.should.length, 1),
      ),
      target: 100,
    },
    {
      label: "Roadmap",
      current: pct(completedMilestones, totalMilestones),
      target: 100,
    },
  ];
}

export function overallReadiness(analysis: SkillAnalysis, targetRole: string): number {
  const family = detectRoleFamily(targetRole);
  if (family.id !== "generic" && family.must.length > 0) {
    const owned = family.must.filter((item) =>
      analysis.existing_skills.some((skill) => skillMatches(skill, item)),
    ).length;
    return Math.round((owned / family.must.length) * 100);
  }

  const owned = analysis.existing_skills.length;
  const needs = analysis.must_learn.length;
  const total = owned + needs;
  if (total === 0) return 0;
  return Math.round((owned / total) * 100);
}
