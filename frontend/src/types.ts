// One saved optimization run, as returned by the backend API.
export type OptimizationRun = {
  id: number;
  asin: string;
  originalTitle: string;
  originalBullets: string[];
  originalDescription: string;
  optimizedTitle: string;
  optimizedBullets: string[];
  optimizedDescription: string;
  suggestedKeywords: string[];
  model: string;
  promptVersion: string;
  createdAt: string; // ISO date string
};
