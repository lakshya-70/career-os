import type { z } from "zod";
import { generateJson } from "@/lib/ai/provider";
import type { PlanSource } from "@/lib/types";

type RunArgs<T> = {
  label: string;
  system: string;
  prompt: string;
  schema: z.ZodType<T>;
  fallback: () => T;
};

/**
 * Runs one AI step and degrades to the deterministic planner on any failure
 * (missing key, timeout, malformed JSON, schema mismatch). This keeps the
 * product usable in demos and avoids surfacing raw provider errors to users.
 */
export async function runAiStep<T>({
  label,
  system,
  prompt,
  schema,
  fallback,
}: RunArgs<T>): Promise<{ data: T; source: PlanSource }> {
  try {
    const { data, source } = await generateJson(system, prompt);
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      console.warn(`[ai:${label}] schema mismatch, using fallback planner`, parsed.error.flatten());
      return { data: fallback(), source: "fallback" };
    }
    return { data: parsed.data, source };
  } catch (error) {
    console.warn(
      `[ai:${label}] provider unavailable, using fallback planner:`,
      error instanceof Error ? error.message : error,
    );
    return { data: fallback(), source: "fallback" };
  }
}
