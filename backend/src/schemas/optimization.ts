import { z } from "zod";

// ---------- Request validation ----------

// ASINs are 10 letters/digits. Normalise user input before checking it.
export const AsinSchema = z
  .string({ error: "asin is required" })
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{10}$/, "ASIN must be exactly 10 letters or digits (e.g. B09B8V1LZ3)");

export const OptimizeBodySchema = z.object({
  asin: AsinSchema,
});

// ---------- LLM output validation ----------

// Single source of truth for the AI output: used to build the JSON Schema we send
// to Gemini (constrained decoding) AND to validate what comes back (runtime check).
export const OptimizationSchema = z.object({
  optimizedTitle: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .describe("Improved product title, at most 200 characters"),
  optimizedBullets: z
    .array(z.string().trim().min(1))
    .length(5)
    .describe("Exactly 5 benefit-led bullet points"),
  optimizedDescription: z
    .string()
    .trim()
    .min(1)
    .describe("Persuasive plain-text description in short paragraphs, no HTML"),
  suggestedKeywords: z
    .array(z.string().trim().min(1))
    .min(3)
    .max(5)
    .describe("3 to 5 high-intent search phrases not already in the original title"),
});

export type Optimization = z.infer<typeof OptimizationSchema>;
