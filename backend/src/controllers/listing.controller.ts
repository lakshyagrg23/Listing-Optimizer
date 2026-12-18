import type { Request, Response } from "express";
import { createRun, findRunsByAsin } from "../repositories/listing.repository.js";
import { AsinSchema, OptimizeBodySchema } from "../schemas/optimization.js";
import { fetchAmazonListing } from "../services/amazonFetcher.js";
import { optimizeListing } from "../services/llmOptimizer.js";
import { AppError } from "../utils/AppError.js";

// POST /api/optimize  body: { asin }
// Fetch the Amazon listing -> optimize it with Gemini -> save the run -> return it.
export async function optimize(req: Request, res: Response) {
  const parsed = OptimizeBodySchema.safeParse(req.body ?? {});
  if (!parsed.success) throw new AppError(400, parsed.error.issues[0].message);

  const { asin } = parsed.data;
  const original = await fetchAmazonListing(asin);
  const { optimization, model, promptVersion } = await optimizeListing(original);
  const run = await createRun({ original, optimization, model, promptVersion });

  res.status(201).json({ run });
}

// GET /api/history/:asin  ->  { runs } newest first (empty array if none)
export async function getHistory(req: Request, res: Response) {
  const parsed = AsinSchema.safeParse(req.params.asin);
  if (!parsed.success) throw new AppError(400, parsed.error.issues[0].message);

  const runs = await findRunsByAsin(parsed.data);
  res.json({ runs });
}
