import { Router } from "express";
import { getHistory, optimize } from "../controllers/listing.controller.js";

export const listingRoutes = Router();

listingRoutes.post("/optimize", optimize);
listingRoutes.get("/history/:asin", getHistory);
