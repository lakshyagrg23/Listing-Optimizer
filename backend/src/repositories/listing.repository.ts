import type { OptimizationRun as OptimizationRunRow } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import type { Optimization } from "../schemas/optimization.js";
import type { ScrapedListing } from "../services/amazonFetcher.js";

const HISTORY_LIMIT = 50;

// The shape returned by the API. Same as the DB row, but JSON columns typed as string[].
export type OptimizationRun = Omit<
  OptimizationRunRow,
  "originalBullets" | "optimizedBullets" | "suggestedKeywords"
> & {
  originalBullets: string[];
  optimizedBullets: string[];
  suggestedKeywords: string[];
};

type NewRun = {
  original: ScrapedListing;
  optimization: Optimization;
  model: string;
  promptVersion: string;
};

export async function createRun({ original, optimization, model, promptVersion }: NewRun) {
  const row = await prisma.optimizationRun.create({
    data: {
      asin: original.asin,
      originalTitle: original.title,
      originalBullets: original.bullets,
      originalDescription: original.description,
      optimizedTitle: optimization.optimizedTitle,
      optimizedBullets: optimization.optimizedBullets,
      optimizedDescription: optimization.optimizedDescription,
      suggestedKeywords: optimization.suggestedKeywords,
      model,
      promptVersion,
    },
  });
  return toOptimizationRun(row);
}

// Newest first. Uses the (asin, createdAt) index.
export async function findRunsByAsin(asin: string) {
  const rows = await prisma.optimizationRun.findMany({
    where: { asin },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: HISTORY_LIMIT,
  });
  return rows.map(toOptimizationRun);
}

// JSON columns come back typed as generic JSON. We only ever write string arrays
// (validated by Zod before saving), so it is safe to treat them as string[].
function toOptimizationRun(row: OptimizationRunRow): OptimizationRun {
  return {
    ...row,
    originalBullets: row.originalBullets as string[],
    optimizedBullets: row.optimizedBullets as string[],
    suggestedKeywords: row.suggestedKeywords as string[],
  };
}
