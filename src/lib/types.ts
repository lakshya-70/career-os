export type SkillAnalysis = {
  existing_skills: string[];
  must_learn: string[];
  should_learn: string[];
  can_learn: string[];
  identified_gap: string;
};

export type Milestone = {
  id: string;
  timeline: string;
  learning_focus: string;
  suggested_activity: string;
  skills: string[];
  deliverable: string;
};

export type Roadmap = {
  summary: string;
  target_role: string;
  timeline_weeks: number;
  weekly_hours: number;
  milestones: Milestone[];
};

export type ProjectLevel = "Beginner" | "Intermediate" | "Advanced";

export type ProjectRecommendation = {
  title: string;
  level: ProjectLevel;
  description: string;
  tech_stack: string[];
  outcomes: string[];
  estimated_hours: number;
};

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  education: string;
  current_skills: string[];
  interests: string[];
  target_role: string;
  weekly_hours: number;
  timeline_weeks: number;
  onboarding_complete: boolean;
  created_at?: string;
  updated_at?: string;
};

export type AnalysisRecord = {
  id?: string;
  target_role: string;
  analysis: SkillAnalysis;
  source?: PlanSource;
  created_at?: string;
};

export type PlanSource = "openai" | "gemini" | "fallback";

export type PlanSources = {
  analysis: PlanSource;
  roadmap: PlanSource;
  projects: PlanSource;
};

export type AnalysisResult = {
  analysis: SkillAnalysis;
  source: PlanSource;
};

export type RoadmapResult = {
  roadmap: Roadmap;
  source: PlanSource;
};

export type ProjectsResult = {
  projects: ProjectRecommendation[];
  source: PlanSource;
};

export type Workspace = {
  profile: Profile | null;
  analysis: AnalysisRecord | null;
  roadmap: Roadmap | null;
  projects: ProjectRecommendation[];
  progress: Record<string, boolean>;
  roadmapId: string | null;
  sources: PlanSources;
};

export type OnboardingPayload = {
  full_name: string;
  education: string;
  current_skills: string[];
  interests: string[];
  target_role: string;
  weekly_hours: number;
  timeline_weeks: number;
};

export type AiGenerationInput = OnboardingPayload & {
  email?: string;
};

export const EMPTY_WORKSPACE: Workspace = {
  profile: null,
  analysis: null,
  roadmap: null,
  projects: [],
  progress: {},
  roadmapId: null,
  sources: { analysis: "fallback", roadmap: "fallback", projects: "fallback" },
};
