// A "Review" is one code roast: the code that was submitted,
// who roasted it (Linus, DHH, etc.), and what they said.

import mongoose, { Schema, InferSchemaType } from "mongoose";

const reviewSchema = new Schema(
  {
    code: { type: String, required: true }, // the code the user pasted
    reviewerId: { type: String, required: true }, // e.g. "linus" — matches a key in personalities.ts
    reviewText: { type: String, required: true }, // the review (markdown)
  },
  {
    timestamps: true, // adds createdAt + updatedAt automatically
  },
);

// Type derived from the schema — saves us from typing the same fields twice.
export type ReviewDoc = InferSchemaType<typeof reviewSchema>;

export const Review = mongoose.model("Review", reviewSchema);
