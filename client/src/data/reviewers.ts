// UI metadata for each reviewer. The actual personality (system prompt) lives on the server.
// This file just holds what we display: name, emoji, tagline.
//
// IMPORTANT: the `id` field MUST match the keys in server/src/data/personalities.ts.

export type ReviewerUI = {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
};

export const REVIEWERS: ReviewerUI[] = [
  {
    id: "linus",
    name: "Linus Torvalds",
    emoji: "🐧",
    tagline: "Will call your code garbage. Probably right.",
  },
  {
    id: "dhh",
    name: "DHH",
    emoji: "🛤️",
    tagline: "You don't need that abstraction.",
  },
  {
    id: "toxicManager",
    name: "Toxic Ex-Manager",
    emoji: "📅",
    tagline: "Let's circle back on this in a 1:1.",
  },
  {
    id: "intern",
    name: "HN Intern",
    emoji: "🚀",
    tagline: "Have you tried Bun? Or Zig? Or Rust?",
  },
  {
    id: "tiredSenior",
    name: "Tired Senior",
    emoji: "😴",
    tagline: "lgtm 👍 ship it",
  },
  {
    id: "enterpriseArchitect",
    name: "Enterprise Architect",
    emoji: "🏛️",
    tagline: "This needs an AbstractFactoryStrategyBuilder.",
  },
  {
    id: "karpathy",
    name: "Karpathy",
    emoji: "🧠",
    tagline: "Let's think about this from first principles.",
  },
];
