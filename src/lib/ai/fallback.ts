import { detectRoleFamily, skillMatches, type ActivityStyle } from "@/lib/skill-catalog";
import type {
  Milestone,
  ProjectRecommendation,
  Roadmap,
  SkillAnalysis,
} from "@/lib/types";
import type { GenerateInput } from "@/lib/ai/schemas";
import { clamp } from "@/lib/utils";

function dedupe(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    const key = value.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(value.trim());
  }
  return result;
}

function missingFrom(catalog: string[], owned: string[]): string[] {
  return dedupe(catalog).filter(
    (item) => !owned.some((skill) => skillMatches(skill, item)),
  );
}

function relevantOwned(input: GenerateInput, familyMust: string[], familyShould: string[], familyCan: string[]) {
  const pool = [...familyMust, ...familyShould, ...familyCan];
  const relevant = input.current_skills.filter((skill) =>
    pool.some((entry) => skillMatches(entry, skill)),
  );
  return dedupe(relevant.length > 0 ? relevant : input.current_skills);
}

export function analyzeSkillsFallback(input: GenerateInput): SkillAnalysis {
  const family = detectRoleFamily(input.target_role);
  const existing = relevantOwned(input, family.must, family.should, family.can);

  const must = missingFrom(family.must, input.current_skills);
  const should = missingFrom(family.should, [...input.current_skills, ...must]);
  const can = missingFrom(family.can, [...input.current_skills, ...must, ...should]);

  const role = input.target_role;
  const topGaps = must.slice(0, 3);
  const strengths = existing.slice(0, 3);

  let identifiedGap: string;
  if (topGaps.length === 0) {
    identifiedGap = `Your skill base already covers the core requirements for ${role}. The real gap is proof: hiring managers still need to see shipped work, measurable outcomes and a clear narrative. With ${input.weekly_hours} hrs/week across ${input.timeline_weeks} weeks, focus on two portfolio-grade projects, then rehearse your story for interviews.`;
  } else {
    const strengthLine =
      strengths.length > 0
        ? `You already have a foundation in ${strengths.join(", ")}.`
        : `You are starting without a role-specific foundation, which is fine — sequence matters more than speed.`;
    identifiedGap = `${strengthLine} The biggest blind spot for ${role} is ${topGaps.join(", ")} — these are the skills that appear in almost every job description and are usually tested in interviews. With ${input.weekly_hours} hrs/week across ${input.timeline_weeks} weeks, start with ${topGaps[0]} and ship one small artifact per phase so the gap closes with evidence, not just certificates.`;
  }

  return {
    existing_skills: existing,
    must_learn: must,
    should_learn: should,
    can_learn: can,
    identified_gap: identifiedGap,
  };
}

const EXTRA_FOCUS = [
  "Portfolio & personal brand",
  "Mock interviews & feedback",
  "Networking & applications",
  "System design practice",
  "Open-source contribution",
];

const ACTIVITY_TEMPLATES: Record<ActivityStyle, ((skills: string[], focus: string) => string)[]> = {
  build: [
    (skills) =>
      `Build a small demo from scratch using ${skills.join(" + ")}, then refactor it to add error handling and tests.`,
    (skills) =>
      `Clone a feature you admire and rebuild it with ${skills.join(" + ")}; write a README explaining your trade-offs.`,
    (skills) =>
      `Ship a focused mini-project that applies ${skills.join(" + ")} and deploy it to a public URL.`,
    (skills, focus) =>
      `Work through the ${skills[0] ?? focus} documentation with a hands-on kata, then document three gotchas you hit.`,
  ],
  analyze: [
    (skills) =>
      `Take a public dataset and answer three business questions using ${skills.join(" + ")}.`,
    (skills) =>
      `Rebuild an existing dashboard with ${skills.join(" + ")} and add a written insight summary.`,
    (skills) =>
      `Run a small end-to-end analysis with ${skills.join(" + ")} and publish the notebook with clear next steps.`,
    (skills) =>
      `Design a measurement plan for a real product using ${skills.join(" + ")} and validate it on sample data.`,
  ],
  design: [
    (skills) =>
      `Redesign two screens using ${skills.join(" + ")} and annotate every design decision.`,
    (skills) =>
      `Run three quick user interviews, synthesise findings and iterate a prototype using ${skills.join(" + ")}.`,
    (skills) =>
      `Add a reusable component to your design system and test it with ${skills.join(" + ")}.`,
    (skills) =>
      `Complete a 24-hour design challenge focused on ${skills.join(" + ")} and publish the case study.`,
  ],
  operate: [
    (skills) =>
      `Set up a hands-on lab with ${skills.join(" + ")} and document the runbook for someone else to reproduce.`,
    (skills) =>
      `Automate a manual task using ${skills.join(" + ")} and measure the time saved.`,
    (skills) =>
      `Break a staging environment on purpose, then detect and fix it using ${skills.join(" + ")}.`,
    (skills) =>
      `Add monitoring and alerts to a small service using ${skills.join(" + ")} and record a failure drill.`,
  ],
  product: [
    (skills) =>
      `Write a one-page PRD for a feature that requires ${skills.join(" + ")}.`,
    (skills) =>
      `Analyse a product funnel with ${skills.join(" + ")} and propose three prioritised experiments.`,
    (skills) =>
      `Run a one-week discovery sprint using ${skills.join(" + ")} and present a go/no-go recommendation.`,
    (skills) =>
      `Write user stories and acceptance criteria for a real workflow using ${skills.join(" + ")}.`,
  ],
  secure: [
    (skills) =>
      `Audit a deliberately vulnerable app using ${skills.join(" + ")} and document findings by severity.`,
    (skills) =>
      `Build a detection rule and test it against a simulated attack using ${skills.join(" + ")}.`,
    (skills) =>
      `Threat-model a small system using ${skills.join(" + ")} and produce a mitigation plan.`,
    (skills) =>
      `Complete a CTF room focused on ${skills.join(" + ")} and write a walkthrough.`,
  ],
};

const DELIVERABLES: Record<ActivityStyle, string[]> = {
  build: ["Deployed repo with README", "Working demo + short write-up", "Tested feature + review notes"],
  analyze: ["Published notebook + insight memo", "Dashboard + stakeholder summary", "Analysis report with recommendations"],
  design: ["Figma case study", "Prototype + usability notes", "Design spec + component docs"],
  operate: ["Working pipeline + runbook", "Monitoring dashboard + incident notes", "Automation script + time-saved metric"],
  product: ["One-page PRD + metrics", "Experiment plan + results", "Discovery report + recommendation"],
  secure: ["Findings report by severity", "Detection rule + incident timeline", "Threat model + remediation plan"],
};

function chunk<T>(values: T[], groups: number): T[][] {
  const result: T[][] = [];
  const base = Math.floor(values.length / groups);
  const extra = values.length % groups;
  let index = 0;
  for (let group = 0; group < groups; group += 1) {
    const size = base + (group < extra ? 1 : 0);
    result.push(values.slice(index, index + size));
    index += size;
  }
  return result;
}

function timelineLabel(index: number, blockWeeks: number, totalWeeks: number) {
  const start = index * blockWeeks + 1;
  const end = Math.min(totalWeeks, start + blockWeeks - 1);
  return start === end ? `Week ${start}` : `Week ${start}-${end}`;
}

export function buildRoadmapFallback(
  input: GenerateInput,
  analysis: SkillAnalysis,
): Roadmap {
  const family = detectRoleFamily(input.target_role);
  const weeks = clamp(input.timeline_weeks, 2, 52);
  const hours = clamp(input.weekly_hours, 1, 60);
  const blockWeeks = weeks <= 8 ? 1 : weeks <= 16 ? 2 : 3;
  const minBlocks = Math.min(3, weeks);
  const blockCount = clamp(Math.ceil(weeks / blockWeeks), minBlocks, 12);

  const sequence = dedupe([
    ...analysis.must_learn,
    ...analysis.should_learn,
    ...analysis.can_learn,
  ]);

  while (sequence.length < blockCount) {
    const extra = EXTRA_FOCUS[sequence.length % EXTRA_FOCUS.length];
    sequence.push(extra);
  }

  const groups = chunk(sequence.slice(0, Math.max(blockCount, sequence.length)), blockCount);
  const templates = ACTIVITY_TEMPLATES[family.activityStyle];
  const deliverables = DELIVERABLES[family.activityStyle];

  const milestones: Milestone[] = groups.map((group, index) => {
    const focusSkills = group.filter(Boolean);
    const focus =
      focusSkills.length === 0
        ? EXTRA_FOCUS[index % EXTRA_FOCUS.length]
        : focusSkills.length === 1
          ? focusSkills[0]
          : focusSkills.length === 2
            ? `${focusSkills[0]} + ${focusSkills[1]}`
            : `${focusSkills[0]}, ${focusSkills[1]} +${focusSkills.length - 2} more`;

    const isFinal = index === groups.length - 1;
    const activity = isFinal
      ? `Polish your three strongest artifacts, write STAR stories for each, and run two mock interviews to collect feedback.`
      : templates[index % templates.length](focusSkills.length ? focusSkills : [focus], focus);

    return {
      id: `ms-${index + 1}`,
      timeline: timelineLabel(index, blockWeeks, weeks),
      learning_focus: focus,
      suggested_activity: activity,
      skills: focusSkills.filter((skill) => !EXTRA_FOCUS.includes(skill)),
      deliverable: isFinal
        ? "Portfolio-ready artifact, resume bullets and mock-interview notes"
        : deliverables[index % deliverables.length],
    };
  });

  const summary = `A ${weeks}-week plan (~${weeks * hours} focused hours) that closes your ${analysis.must_learn.length} core gaps for ${input.target_role}. Each phase ends with a shippable artifact so progress is visible and interview-ready.`;

  return {
    summary,
    target_role: input.target_role,
    timeline_weeks: weeks,
    weekly_hours: hours,
    milestones,
  };
}

const BASE_HOURS: Record<ProjectRecommendation["level"], number> = {
  Beginner: 12,
  Intermediate: 26,
  Advanced: 46,
};

export function recommendProjectsFallback(
  input: GenerateInput,
  analysis: SkillAnalysis,
): ProjectRecommendation[] {
  const family = detectRoleFamily(input.target_role);
  const factor = clamp(input.weekly_hours / 10, 0.7, 1.6);
  const levels: ProjectRecommendation["level"][] = ["Beginner", "Intermediate", "Advanced"];

  return levels.map((level) => {
    const seed = family.projects[level];
    const gapHighlight = analysis.must_learn.slice(0, 2);
    return {
      title: seed.title,
      level,
      description: gapHighlight.length
        ? `${seed.description} Directly exercises ${gapHighlight.join(" and ")} from your skill-gap plan.`
        : seed.description,
      tech_stack: seed.tech,
      outcomes: seed.outcomes,
      estimated_hours: Math.max(4, Math.round((BASE_HOURS[level] * factor) / 2) * 2),
    };
  });
}
