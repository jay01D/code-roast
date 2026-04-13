// POST /review
// Body: { code: string, reviewerId: string }
// Pipeline: validate → ask GPT in the chosen reviewer's voice → save to Mongo → return.

import { Router } from "express";
import { generateReview } from "../services/generateReview.js";
import { Review } from "../db/Review.js";

export const reviewRouter = Router();

reviewRouter.post("/", async (req, res) => {
  try {
    const { code, reviewerId } = req.body as {
      code?: string;
      reviewerId?: string;
    };

    // Basic validation — fail fast with clear messages.
    if (!code || typeof code !== "string" || code.trim().length === 0) {
      return res.status(400).json({ error: "code is required" });
    }
    if (!reviewerId || typeof reviewerId !== "string") {
      return res.status(400).json({ error: "reviewerId is required" });
    }

    console.log(
      `new review request: reviewer=${reviewerId}, code length=${code.length}`,
    );

    // Step 1: ask GPT to write the review in the chosen voice.
    const reviewText = await generateReview(code, reviewerId);

    // Step 2: save to Mongo so it shows up in history.
    const saved = await Review.create({
      code,
      reviewerId,
      reviewText,
    });

    // Step 3: send everything back so the frontend can render + refresh history.
    return res.json({
      reviewId: saved._id,
      reviewerId,
      reviewText,
      createdAt: saved.createdAt,
    });
  } catch (error) {
    console.error("review error:", error);
    const message =
      error instanceof Error ? error.message : "something went wrong";
    return res.status(500).json({ error: message });
  }
});
