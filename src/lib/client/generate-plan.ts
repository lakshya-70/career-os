import { z } from "zod";
import {
  saveAnalysis,
  saveProfile,
  saveProjects,
  saveRoadmap,
} from "@/lib/data/store";
import type { PlanSource } from "@/lib/types";

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const payload = (await response.json().catch(() => null)) as
    | (T & { error?: string })
    | null;

  if (!response.ok) {
    throw new Error(payload?.error ?? `Request failed (${response.status}).`);
  }
  if (!payload) throw new Error("The server returned an empty response.");
  return payload;
}

export type GenerationStage = "profile" | "analysis" | "roadmap" | "projects" | "saving";

export type GenerationResult = {
  analysisSource: PlanSource;
  roadmapSource: PlanSource;
  projectsSource: PlanSource;
  roadmapId: string;
};

const analysisResponseSchema = z.object({
  analysis: z.object({
    existing_skills: z.array(z.string()),
    must_learn: z.array(z.string()),
    should_learn: z.array(z.string()),
    can_learn: z.array(z.string()),
    identified_gap: z.string(),
  }),
  source: z.enum(["openai", "gemini", "fallback"]),
});

const roadmapResponseSchema = z.object({
  roadmap: z.object({
    summary: z.string(),
    target_role: z.string(),
    timeline_weeks: z.number(),
    weekly_hours: z.number(),
    milestones: z.array(
      z.object({
        id: z.string(),
        timeline: z.string(),
        learning_focus: z.string(),
        suggested_activity: z.string(),
        skills: z.array(z.string()),
        deliverable: z.string(),
      }),
    ),
  }),
  source: z.enum(["openai", "gemini", "fallback"]),
});

const projectsResponseSchema = z.object({
  projects: z.array(
    z.object({
      title: z.string(),
      level: z.enum(["Beginner", "Intermediate", "Advanced"]),
      description: z.string(),
      tech_stack: z.array(z.string()),
      outcomes: z.array(z.string()),
      estimated_hours: z.number(),
    }),
  ),
  source: z.enum(["openai", "gemini", "fallback"]),
});

export type GeneratePayload = {
  full_name: string;
  education: string;
  current_skills: string[];
  interests: string[];
  target_role: string;
  weekly_hours: number;
  timeline_weeks: number;
};

/**
 * Full generation flow: profile -> skill gap -> roadmap + projects.
 * All writes go through the data layer, which persists to Supabase when
 * configured and to a local demo store otherwise.
 */
export async function generatePlanForUser(
  userId: string,
  email: string,
  payload: GeneratePayload,
  onStage?: (stage: GenerationStage) => void,
): Promise<GenerationResult> {
  onStage?.("profile");
  await saveProfile(userId, { ...payload, email });

  onStage?.("analysis");
  const analysisResponse = analysisResponseSchema.parse(
    await postJson<unknown>("/api/analyze-skills", { ...payload, email }),
  );
  await saveAnalysis(
    userId,
    payload.target_role,
    analysisResponse.analysis,
    analysisResponse.source,
  );

  onStage?.("roadmap");
  const [roadmapResponse, projectsResponse] = await Promise.all([
    postJson<unknown>("/api/generate-roadmap", {
      ...payload,
      analysis: analysisResponse.analysis,
    }).then((data) => roadmapResponseSchema.parse(data)),
    postJson<unknown>("/api/recommend-projects", {
      ...payload,
      analysis: analysisResponse.analysis,
    }).then((data) => projectsResponseSchema.parse(data)),
  ]);

  onStage?.("saving");
  const roadmapId = await saveRoadmap(
    userId,
    roadmapResponse.roadmap,
    roadmapResponse.source,
  );
  await saveProjects(
    userId,
    payload.target_role,
    projectsResponse.projects,
    projectsResponse.source,
  );

  return {
    analysisSource: analysisResponse.source,
    roadmapSource: roadmapResponse.source,
    projectsSource: projectsResponse.source,
    roadmapId,
  };
}
