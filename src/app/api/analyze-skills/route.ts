import { analysisSchema, generateInputSchema } from "@/lib/ai/schemas";
import { analyzeSkillsFallback } from "@/lib/ai/fallback";
import { analysisPrompt } from "@/lib/ai/prompts";
import { runAiStep } from "@/lib/ai/run";
import { checkRateLimit, jsonError, rateLimitResponse } from "@/lib/api/guard";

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

  const parsed = generateInputSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid onboarding data.");
  }

  const input = parsed.data;
  const { system, prompt } = analysisPrompt(input);

  const { data, source } = await runAiStep({
    label: "analyze-skills",
    system,
    prompt,
    schema: analysisSchema,
    fallback: () => analyzeSkillsFallback(input),
  });

  return Response.json(
    { analysis: data, source },
    { headers: { "Cache-Control": "no-store" } },
  );
}
