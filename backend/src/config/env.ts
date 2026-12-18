import { existsSync } from "node:fs";
import { z } from "zod";

// Load backend/.env in local development. On hosting platforms the
// variables are set in the environment directly, so the file is optional.
if (existsSync(".env")) process.loadEnvFile();

// Treat empty strings (e.g. `SCRAPER_API_KEY=`) as "not set".
const optionalString = z
  .string()
  .optional()
  .transform((value) => value || undefined);

const EnvSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  DATABASE_URL: z.url(),
  GEMINI_API_KEY: z.string().min(1, "GEMINI_API_KEY is required"),
  GEMINI_MODEL: z.string().min(1).default("gemini-3.8-flash"),
  // One origin or a comma-separated list, e.g. "http://localhost:5173,https://my-app.vercel.app"
  CORS_ORIGIN: z
    .string()
    .min(1)
    .default("http://localhost:5173")
    .transform((value) => value.split(",").map((origin) => origin.trim().replace(/\/$/, ""))),
  SCRAPER_API_KEY: optionalString,
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:\n" + z.prettifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;
