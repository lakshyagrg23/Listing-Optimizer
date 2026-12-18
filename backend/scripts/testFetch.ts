// Manual test from the command line.
//   Fetch only:          npm run fetch:test -- B09B8V1LZ3
//   Fetch + optimize:    npm run fetch:test -- B09B8V1LZ3 --optimize
import { fetchAmazonListing } from "../src/services/amazonFetcher.js";
import { optimizeListing } from "../src/services/llmOptimizer.js";
import { AppError } from "../src/utils/AppError.js";

const asin = (process.argv[2] ?? "").trim().toUpperCase();
const shouldOptimize = process.argv.includes("--optimize");

if (!/^[A-Z0-9]{10}$/.test(asin)) {
  console.error("Usage: npm run fetch:test -- <ASIN> [--optimize]   (e.g. B09B8V1LZ3)");
  process.exit(1);
}

try {
  let startedAt = Date.now();
  const listing = await fetchAmazonListing(asin);
  console.log("=== Original listing ===");
  console.log(JSON.stringify(listing, null, 2));
  console.log(
    `Fetched in ${Date.now() - startedAt}ms - ${listing.bullets.length} bullets, ` +
      `${listing.description.length} description chars`,
  );

  if (shouldOptimize) {
    startedAt = Date.now();
    const result = await optimizeListing(listing);
    console.log("\n=== Optimized listing ===");
    console.log(JSON.stringify(result, null, 2));
    console.log(
      `Optimized in ${Date.now() - startedAt}ms - title ${result.optimization.optimizedTitle.length} chars`,
    );
  }
} catch (err) {
  if (err instanceof AppError) {
    console.error(`Failed with ${err.statusCode}: ${err.message}`);
  } else {
    console.error("Unexpected error:", err);
  }
  process.exit(1);
}
