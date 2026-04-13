// Main page — wires together CodeInput, ReviewerPicker, ReviewDisplay, and HistorySidebar.
// Talks to the Express backend at /review (POST) and /reviews (GET).

import { useEffect, useState } from "react";
import { CodeInput } from "./components/CodeInput.js";
import { ReviewerPicker } from "./components/ReviewerPicker.js";
import { ReviewDisplay } from "./components/ReviewDisplay.js";
import { HistorySidebar, HistoryItem } from "./components/HistorySidebar.js";
import { REVIEWERS } from "./data/reviewers.js";

const API_URL = "http://localhost:4001";

export default function App() {
  // Form state
  const [code, setCode] = useState("");
  const [selectedReviewer, setSelectedReviewer] = useState(REVIEWERS[0].id);

  // Result state
  const [reviewText, setReviewText] = useState("");
  const [displayedReviewerId, setDisplayedReviewerId] = useState("");

  // UI state
  const [isBusy, setIsBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // History state
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Load history once on mount.
  useEffect(() => {
    refreshHistory();
  }, []);

  async function refreshHistory() {
    try {
      const response = await fetch(`${API_URL}/reviews`);
      const data = await response.json();
      setHistory(data.reviews ?? []);
    } catch (err) {
      console.error("could not load history:", err);
    }
  }

  async function handleGetReview() {
    if (!code.trim()) {
      setErrorMessage("paste some code first");
      return;
    }

    setErrorMessage("");
    setIsBusy(true);
    setReviewText("");

    try {
      const response = await fetch(`${API_URL}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          reviewerId: selectedReviewer,
        }),
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.error || `request failed: ${response.status}`);
      }

      const data = await response.json();
      setReviewText(data.reviewText);
      setDisplayedReviewerId(data.reviewerId);

      // Refresh history so the new review shows up in the sidebar.
      await refreshHistory();
    } catch (err) {
      console.error(err);
      setErrorMessage(
        err instanceof Error ? err.message : "something went wrong",
      );
    } finally {
      setIsBusy(false);
    }
  }

  async function handleHistorySelect(id: string) {
    try {
      const response = await fetch(`${API_URL}/reviews/${id}`);
      const data = await response.json();
      const review = data.review;
      // Load the past review into the main view.
      setCode(review.code);
      setSelectedReviewer(review.reviewerId);
      setReviewText(review.reviewText);
      setDisplayedReviewerId(review.reviewerId);
      setErrorMessage("");
    } catch (err) {
      console.error("could not load review:", err);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Main column */}
      <main className="flex-1 max-w-5xl mx-auto p-6 space-y-6">
        <header>
          <h1 className="text-3xl font-bold text-gray-900">CodeRoast</h1>
          <p className="text-gray-600 mt-1">
            Paste code, pick a reviewer, get roasted (or praised).
          </p>
        </header>

        <section>
          <h2 className="text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
            1. Your code
          </h2>
          <CodeInput value={code} onChange={setCode} disabled={isBusy} />
        </section>

        <section>
          <h2 className="text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
            2. Pick a reviewer
          </h2>
          <ReviewerPicker
            selectedId={selectedReviewer}
            onSelect={setSelectedReviewer}
            disabled={isBusy}
          />
        </section>

        <section className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleGetReview}
            disabled={isBusy || !code.trim()}
            className="px-6 py-3 rounded-md bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {isBusy ? "Roasting..." : "Get Review"}
          </button>
          {errorMessage && (
            <p className="text-red-600 text-sm">{errorMessage}</p>
          )}
        </section>

        <section>
          <h2 className="text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
            3. The review
          </h2>
          <ReviewDisplay
            reviewText={reviewText}
            reviewerId={displayedReviewerId}
            isBusy={isBusy}
          />
        </section>
      </main>

      {/* Right sidebar */}
      <HistorySidebar items={history} onSelect={handleHistorySelect} />
    </div>
  );
}
