import { projectsRequestSchema, projectsSchema } from "@/lib/ai/schemas";
import { recommendProjectsFallback } from "@/lib/ai/fallback";
import { projectsPrompt } from "@/lib/ai/prompts";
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

  const parsed = projectsRequestSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid project request.");
  }

  const input = parsed.data;
  const { system, prompt } = projectsPrompt(input, input.analysis);

  const { data, source } = await runAiStep({
    label: "recommend-projects",
    system,
    prompt,
    schema: projectsSchema,
    fallback: () => ({
      projects: recommendProjectsFallback(input, input.analysis),
    }),
  });

  return Response.json(
    { projects: data.projects, source },
    { headers: { "Cache-Control": "no-store" } },
  );
}
