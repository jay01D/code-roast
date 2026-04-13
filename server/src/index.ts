// Entry point for the backend server.
// Loads env vars, sets up Express, connects to Mongo, mounts routes, listens.

import "dotenv/config";
import express from "express";
import cors from "cors";

import { connectToDatabase } from "./db/connect.js";
import { reviewRouter } from "./routes/review.js";
import { reviewsRouter } from "./routes/reviews.js";

const app = express();

// CORS lets the frontend (port 5174) talk to this backend (port 4001).
app.use(cors());

// We accept JSON bodies up to 1MB. Code can be longer than the default 100KB.
app.use(express.json({ limit: "1mb" }));

// Health check — useful for "is this thing alive?" curl tests.
app.get("/health", (_req, res) => {
  res.json({ ok: true, message: "code-roast server is alive" });
});

// /review = create a new review (POST)
// /reviews = list past reviews (GET) and get one by id (GET /reviews/:id)
app.use("/review", reviewRouter);
app.use("/reviews", reviewsRouter);

// Bootstrap async because top-level await isn't on by default.
(async () => {
  await connectToDatabase();

  const port = Number(process.env.PORT) || 4001;
  app.listen(port, () => {
    console.log(`code-roast server listening on http://localhost:${port}`);
  });
})();
