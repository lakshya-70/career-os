import { roadmapRequestSchema, roadmapSchema } from "@/lib/ai/schemas";
import { buildRoadmapFallback } from "@/lib/ai/fallback";
import { roadmapPrompt } from "@/lib/ai/prompts";
import { runAiStep } from "@/lib/ai/run";
import { checkRateLimit, jsonError, rateLimitResponse } from "@/lib/api/guard";
import type { Roadmap } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: Request) {
  const limit = checkRateLimit(request);
  if (!limit.ok) return rateLimitResponse(limit.retryAfterSeconds);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body.");
  }

  const parsed = roadmapRequestSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid roadmap request.");
  }

  const input = parsed.data;
  const { system, prompt } = roadmapPrompt(input, input.analysis);

  const fallback = buildRoadmapFallback(input, input.analysis);
  const fallbackShape = {
    summary: fallback.summary,
    milestones: fallback.milestones.map(({ id: _id, ...rest }) => rest),
  };

  const { data, source } = await runAiStep({
    label: "generate-roadmap",
    system,
    prompt,
    schema: roadmapSchema,
    fallback: () => fallbackShape,
  });

  const roadmap: Roadmap = {
    summary: data.summary,
    target_role: input.target_role,
    timeline_weeks: input.timeline_weeks,
    weekly_hours: input.weekly_hours,
    milestones: data.milestones.map((milestone, index) => ({
      id: `ms-${index + 1}`,
      timeline: milestone.timeline,
      learning_focus: milestone.learning_focus,
      suggested_activity: milestone.suggested_activity,
      skills: milestone.skills ?? [],
      deliverable: milestone.deliverable || "Shipped artifact added to your portfolio",
    })),
  };

  return Response.json(
    { roadmap, source },
    { headers: { "Cache-Control": "no-store" } },
  );
}
