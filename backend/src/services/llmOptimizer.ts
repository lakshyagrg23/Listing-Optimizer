import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { z } from "zod";
import { env } from "../config/env.js";
import { type Optimization, OptimizationSchema } from "../schemas/optimization.js";
import { AppError } from "../utils/AppError.js";
import type { ScrapedListing } from "./amazonFetcher.js";
import { buildUserPrompt, PROMPT_VERSION, SYSTEM_INSTRUCTION } from "./prompt.js";

export type OptimizationResult = {
  optimization: Optimization;
  model: string;
  promptVersion: string;
};

const MAX_ATTEMPTS = 2; // first try + 1 retry
const LLM_TIMEOUT_MS = 40_000;
const RETRY_DELAY_MS = 2000;
// Cheaper, faster model used for the retry when the main model is overloaded or rate-limited.
const FALLBACK_MODEL = "gemini-3.5-flash-lite";

const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

// JSON Schema generated from the Zod schema, so Gemini's output format and our
// validation can never drift apart.
const responseJsonSchema = z.toJSONSchema(OptimizationSchema);

/**
 * Asks Gemini to optimize a listing and validates the result.
 * Retries once on an API error (using the fallback model) or on invalid output
 * (telling the model what was wrong), then throws AppError(502).
 */
export async function optimizeListing(listing: ScrapedListing): Promise<OptimizationResult> {
  const userPrompt = buildUserPrompt(listing);
  let model = env.GEMINI_MODEL;
  let retryNote = "";
  let failureMessage = "The AI model could not produce a valid optimization. Please try again.";

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    if (attempt > 1) await sleep(RETRY_DELAY_MS);

    let responseText: string | undefined;

    try {
      const response = await ai.models.generateContent({
        model,
        contents: userPrompt + retryNote,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseJsonSchema,
          // Gemini 3.x: no temperature/topP/topK; low thinking is enough for copywriting.
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          abortSignal: AbortSignal.timeout(LLM_TIMEOUT_MS),
        },
      });
      responseText = response.text;
    } catch (err) {
      // Network error, timeout, rate limit or model overload.
      console.error(`[llmOptimizer] attempt ${attempt}: ${model} request failed`, err);
      failureMessage = "The AI service is temporarily unavailable. Please try again in a moment.";
      model = FALLBACK_MODEL;
      continue;
    }

    const result = parseOptimization(responseText);
    if (result.success) {
      // Record the model that actually produced the output (may be the fallback).
      return { optimization: result.data, model, promptVersion: PROMPT_VERSION };
    }

    console.warn(`[llmOptimizer] attempt ${attempt}: invalid output - ${result.error}`);
    failureMessage = "The AI model returned an invalid response. Please try again.";
    // Tell the model what was wrong so the retry can fix it.
    retryNote = `\n\nYour previous response was rejected because: ${result.error}\nReturn corrected JSON only.`;
  }

  throw new AppError(502, failureMessage);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

type ParseResult = { success: true; data: Optimization } | { success: false; error: string };

// Never trust raw LLM output: parse the JSON, then validate it against the Zod schema.
function parseOptimization(text: string | undefined): ParseResult {
  if (!text) return { success: false, error: "the response was empty" };

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { success: false, error: "the response was not valid JSON" };
  }

  const parsed = OptimizationSchema.safeParse(json);
  if (!parsed.success) return { success: false, error: z.prettifyError(parsed.error) };

  return { success: true, data: parsed.data };
}
