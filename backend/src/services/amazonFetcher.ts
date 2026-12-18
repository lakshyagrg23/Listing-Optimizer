import axios from "axios";
import * as cheerio from "cheerio";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export type ScrapedListing = {
  asin: string;
  title: string;
  bullets: string[];
  description: string;
};

const MAX_ATTEMPTS = 3; // first try + 2 retries
const RETRY_DELAY_MS = 1500;
const REQUEST_TIMEOUT_MS = 15_000;
const SCRAPER_API_TIMEOUT_MS = 60_000; // proxied requests are slower
const MAX_DESCRIPTION_LENGTH = 3000;
const MAX_BULLETS = 10;

// Realistic desktop browser User-Agents. Each attempt uses a different one.
const USER_AGENTS = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0",
];

// Text that only appears on Amazon's robot-check / CAPTCHA pages.
const BLOCK_MARKERS = [
  "robot check",
  "validatecaptcha",
  "type the characters you see",
  "api-services-support@amazon.com",
];

/**
 * Fetches https://www.amazon.com/dp/{asin} and extracts title, bullets and description.
 * Throws AppError(404) if the product doesn't exist, AppError(503) if Amazon keeps blocking us.
 */
export async function fetchAmazonListing(asin: string): Promise<ScrapedListing> {
  let lastError = new AppError(503, "Amazon is unavailable right now. Please try again.");

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    if (attempt > 1) {
      console.warn(`[amazonFetcher] ${asin}: retrying (attempt ${attempt}/${MAX_ATTEMPTS}) - ${lastError.message}`);
      await sleep(RETRY_DELAY_MS * (attempt - 1));
    }

    const userAgent = USER_AGENTS[(attempt - 1) % USER_AGENTS.length];

    let response;
    try {
      response = await requestProductPage(asin, userAgent);
    } catch {
      // Network error or timeout: worth retrying.
      lastError = new AppError(503, "Could not reach Amazon. Please try again.");
      continue;
    }

    // A real 404 means the ASIN doesn't exist; retrying won't help.
    if (response.status === 404) {
      throw new AppError(404, `No Amazon product found for ASIN ${asin}.`);
    }

    const html = String(response.data);
    const listing = parseListing(asin, html);

    // A title means we got a real product page (even if bullets/description are empty).
    if (listing) return listing;

    // No title: either a CAPTCHA/block page (retry) or a page that isn't a product.
    if (response.status >= 500 || isBlockPage(html)) {
      lastError = new AppError(
        503,
        "Amazon blocked the request (robot check). Please wait a minute and try again.",
      );
      continue;
    }

    lastError = new AppError(404, `Could not find a product listing for ASIN ${asin}.`);
  }

  throw lastError;
}

// Makes the HTTP request, directly or through ScraperAPI if a key is configured.
function requestProductPage(asin: string, userAgent: string) {
  const productUrl = `https://www.amazon.com/dp/${asin}`;
  // Accept every status so we can handle 404/503 ourselves instead of axios throwing.
  const validateStatus = () => true;

  if (env.SCRAPER_API_KEY) {
    return axios.get<string>("https://api.scraperapi.com/", {
      params: { api_key: env.SCRAPER_API_KEY, url: productUrl, country_code: "us" },
      timeout: SCRAPER_API_TIMEOUT_MS,
      responseType: "text",
      validateStatus,
    });
  }

  return axios.get<string>(productUrl, {
    headers: {
      "User-Agent": userAgent,
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
    },
    timeout: REQUEST_TIMEOUT_MS,
    responseType: "text",
    validateStatus,
  });
}

function isBlockPage(html: string): boolean {
  const lower = html.toLowerCase();
  return BLOCK_MARKERS.some((marker) => lower.includes(marker));
}

// Returns null when no title is found (not a usable product page).
export function parseListing(asin: string, html: string): ScrapedListing | null {
  const $ = cheerio.load(html);

  const title = cleanText($("#productTitle").text()) || cleanText($("#title").text());
  if (!title) return null;

  return {
    asin,
    title,
    bullets: extractBullets($),
    description: extractDescription($),
  };
}

function extractBullets($: cheerio.CheerioAPI): string[] {
  const selectors = [
    "#feature-bullets ul li span.a-list-item",
    "#featurebullets_feature_div ul li span.a-list-item",
  ];

  for (const selector of selectors) {
    const bullets = $(selector)
      .map((_, el) => cleanText($(el).text()))
      .get()
      .filter((text) => text.length > 0 && !text.startsWith("Make sure this fits"));

    if (bullets.length > 0) return bullets.slice(0, MAX_BULLETS);
  }

  return [];
}

function extractDescription($: cheerio.CheerioAPI): string {
  for (const selector of ["#productDescription", "#aplus"]) {
    const section = $(selector).first();
    if (section.length === 0) continue;

    // Drop inline scripts/styles so their code doesn't end up in the text.
    section.find("script, style").remove();
    const text = cleanText(section.text());

    if (text) return text.slice(0, MAX_DESCRIPTION_LENGTH);
  }

  return "";
}

// Collapses all whitespace (newlines, tabs, repeated spaces) into single spaces.
function cleanText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
