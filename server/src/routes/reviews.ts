// GET /reviews         → list all past reviews (newest first, limited to 50)
// GET /reviews/:id     → fetch one review's full content (used when clicking a history item)

import { Router } from "express";
import { Review } from "../db/Review.js";

export const reviewsRouter = Router();

// List recent reviews. We don't send the full code or reviewText here —
// just metadata for the sidebar list. Saves bandwidth.
reviewsRouter.get("/", async (_req, res) => {
  try {
    const reviews = await Review.find({})
      .sort({ createdAt: -1 }) // newest first
      .limit(50)
      .select("_id reviewerId createdAt") // only the fields the sidebar needs
      .lean(); // .lean() = plain JS objects, faster than full mongoose docs

    return res.json({ reviews });
  } catch (error) {
    console.error("list reviews error:", error);
    return res.status(500).json({ error: "could not load history" });
  }
});

// Fetch one full review by its id. Called when the user clicks a history item.
reviewsRouter.get("/:id", async (req, res) => {
  try {
    const review = await Review.findById(req.params.id).lean();

    if (!review) {
      return res.status(404).json({ error: "review not found" });
    }

    return res.json({ review });
  } catch (error) {
    console.error("get review error:", error);
    return res.status(500).json({ error: "could not load review" });
  }
});
