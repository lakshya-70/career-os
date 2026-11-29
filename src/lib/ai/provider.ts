import type { PlanSource } from "@/lib/types";

export class AiProviderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiProviderError";
  }
}

type AiJsonResponse = {
  data: unknown;
  source: Exclude<PlanSource, "fallback">;
};

const REQUEST_TIMEOUT_MS = 55_000;

/**
 * Free-tier Gemini keys allow only ~20 requests per day per model, so a single
 * exhausted model must not break a demo. These lite models have separate
 * quotas and are tried in order when the primary model is rate limited.
 */
const GEMINI_MODEL_FALLBACKS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-flash-lite-latest",
];

// Remembers the model that last answered so an exhausted model is not retried
// on every request (quota resets daily, process restarts reset this cache).
let preferredGeminiModel: string | null = null;

class GeminiHttpError extends AiProviderError {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "GeminiHttpError";
  }

  /** 429 = quota exhausted today, 404 = model retired for this key. */
  get shouldTryNextModel() {
    return this.status === 429 || this.status === 404;
  }
}

function geminiModels(): string[] {
  const primary = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash";
  const ordered = [
    ...(preferredGeminiModel ? [preferredGeminiModel] : []),
    primary,
    ...GEMINI_MODEL_FALLBACKS,
  ];
  return Array.from(new Set(ordered.filter(Boolean)));
}

export function activeProvider(): Exclude<PlanSource, "fallback"> | null {
  if (process.env.OPENAI_API_KEY?.trim()) return "openai";
  if (process.env.GEMINI_API_KEY?.trim()) return "gemini";
  return null;
}

function extractJson(raw: string): unknown {
  const trimmed = raw.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new AiProviderError("The AI provider returned malformed JSON.");
  }
}

async function callOpenAi(system: string, prompt: string): Promise<unknown> {
  const baseUrl = (process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
        temperature: 0.4,
        max_tokens: 4000,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: prompt },
        ],
      }),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new AiProviderError(
        `OpenAI request failed (${response.status}). ${detail.slice(0, 300)}`,
      );
    }

    const payload = (await response.json()) as {
      choices?: { message?: { content?: string | { type?: string; text?: string }[] } }[];
    };
    const content = payload.choices?.[0]?.message?.content;
    const raw = Array.isArray(content)
      ? content.map((part) => part?.text ?? "").join("")
      : content;
    if (!raw) throw new AiProviderError("OpenAI returned an empty response.");
    return extractJson(raw);
  } finally {
    clearTimeout(timeout);
  }
}

async function requestGemini(
  model: string,
  body: string,
  signal: AbortSignal,
): Promise<unknown> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": process.env.GEMINI_API_KEY as string,
    },
    body,
    signal,
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new GeminiHttpError(
      response.status,
      `Gemini ${model} failed (${response.status}). ${detail.slice(0, 300)}`,
    );
  }

  const payload = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const raw = payload.candidates?.[0]?.content?.parts
    ?.map((part) => part?.text ?? "")
    .join("");
  if (!raw) throw new AiProviderError("Gemini returned an empty response.");
  return extractJson(raw);
}

async function attemptGemini(
  model: string,
  body: string,
  signal: AbortSignal,
  startedAt: number,
): Promise<unknown> {
  try {
    return await requestGemini(model, body, signal);
  } catch (error) {
    // Transient overload (503) is worth one quick retry on the same model.
    const transient = error instanceof GeminiHttpError && error.status >= 500;
    const failedFast = Date.now() - startedAt < 20_000;
    if (!transient || !failedFast) throw error;
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return requestGemini(model, body, signal);
  }
}

async function callGemini(system: string, prompt: string): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const startedAt = Date.now();
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 8192,
      responseMimeType: "application/json",
    },
  });

  try {
    let lastError: unknown = null;

    for (const model of geminiModels()) {
      // Leave room for one more model switch before the abort deadline.
      if (Date.now() - startedAt > REQUEST_TIMEOUT_MS - 10_000) break;
      try {
        const data = await attemptGemini(model, body, controller.signal, startedAt);
        if (preferredGeminiModel !== model) {
          if (preferredGeminiModel) {
            console.info(`[ai:gemini] switched model to ${model}`);
          }
          preferredGeminiModel = model;
        }
        return data;
      } catch (error) {
        lastError = error;
        if (!(error instanceof GeminiHttpError)) throw error;
        if (error.shouldTryNextModel) {
          console.warn(`[ai:gemini] ${model} unavailable (${error.status}), trying next model`);
          continue;
        }
        throw error;
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new AiProviderError("Gemini request failed.");
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Calls the configured AI provider and returns parsed JSON.
 * Throws when no provider is configured or the provider fails; callers are
 * expected to degrade gracefully to the deterministic planner.
 */
export async function generateJson(system: string, prompt: string): Promise<AiJsonResponse> {
  const provider = activeProvider();
  if (!provider) throw new AiProviderError("No AI provider configured.");

  if (provider === "openai") {
    return { data: await callOpenAi(system, prompt), source: "openai" };
  }
  return { data: await callGemini(system, prompt), source: "gemini" };
}
