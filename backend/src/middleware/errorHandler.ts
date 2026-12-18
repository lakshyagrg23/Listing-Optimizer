import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError } from "../utils/AppError.js";

// Catches requests that matched no route.
export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ error: "Route not found" });
};

// Central error handler. Express 5 forwards errors thrown in async handlers here.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // Expected errors we threw on purpose (invalid ASIN, Amazon blocked, etc.).
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  // express.json() throws a SyntaxError for malformed JSON bodies.
  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({ error: "Request body must be valid JSON" });
    return;
  }

  // Anything else is a bug or an outage: log it, hide the details from the client.
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
};
