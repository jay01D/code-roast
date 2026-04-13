// Takes the user's code + a reviewer personality, asks GPT to roast/review it in that voice,
// returns the review text (in Markdown).

import OpenAI from "openai";
import { getPersonality } from "../data/personalities.js";

// One shared OpenAI client. Reads OPENAI_API_KEY from process.env automatically.
const openai = new OpenAI();

export async function generateReview(
  code: string,
  reviewerId: string,
): Promise<string> {
  // Look up the personality (throws if id is unknown — handled in the route).
  const personality = getPersonality(reviewerId);

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini", // cheap + good enough; swap to "gpt-4o" for sharper voice
    messages: [
      { role: "system", content: personality.systemPrompt },
      {
        role: "user",
        // We wrap the code in fences so GPT knows it's code, not prose.
        content: `Review this code:\n\n\`\`\`\n${code}\n\`\`\``,
      },
    ],
    // Higher temperature = more personality variation.
    // Each reviewer should sound distinct, so we let it loose a bit.
    temperature: 0.8,
  });

  const reviewText = response.choices[0]?.message?.content?.trim();

  if (!reviewText) {
    // GPT gave us nothing — return a graceful fallback so the UI doesn't break.
    return "_(The reviewer was speechless.)_";
  }

  return reviewText;
}
