// Renders the review (which comes back as Markdown) using react-markdown.
// react-markdown converts markdown strings into React elements (proper headings,
// lists, code blocks, etc.) — way nicer than dumping raw text in a <pre>.
//
// remark-gfm adds GitHub-flavored markdown support (tables, strikethrough, task lists).

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { REVIEWERS } from "../data/reviewers.js";

type ReviewDisplayProps = {
  reviewText: string;
  reviewerId: string;
  isBusy: boolean;
};

export function ReviewDisplay({
  reviewText,
  reviewerId,
  isBusy,
}: ReviewDisplayProps) {
  const [justCopied, setJustCopied] = useState(false);

  const reviewer = REVIEWERS.find((r) => r.id === reviewerId);

  async function handleCopy() {
    if (!reviewText) return;
    await navigator.clipboard.writeText(reviewText);
    setJustCopied(true);
    setTimeout(() => setJustCopied(false), 1500);
  }

  return (
    <div className="w-full">
      {/* Reviewer label — shows whose voice this review is in. */}
      {reviewer && reviewText && (
        <div className="flex items-center gap-2 mb-2 text-sm text-gray-600">
          <span className="text-xl">{reviewer.emoji}</span>
          <span className="font-medium">{reviewer.name} says:</span>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-lg p-6 min-h-[12rem] shadow-sm">
        {isBusy ? (
          <p className="text-gray-400 italic">Thinking...</p>
        ) : reviewText ? (
          // The "prose" classes (Tailwind Typography) would style this nicely,
          // but we don't want extra deps for the MVP. So we apply spacing manually.
          <div className="text-gray-900 space-y-3 leading-relaxed">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                // Style code blocks so they look like code, not paragraphs.
                code: ({ className, children, ...props }) => {
                  const isInline = !className?.includes("language-");
                  if (isInline) {
                    return (
                      <code
                        className="bg-gray-100 text-pink-700 px-1.5 py-0.5 rounded text-sm font-mono"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  }
                  return (
                    <code
                      className="block bg-gray-900 text-gray-100 p-3 rounded font-mono text-sm overflow-x-auto"
                      {...props}
                    >
                      {children}
                    </code>
                  );
                },
                pre: ({ children }) => <pre className="my-3">{children}</pre>,
                h1: ({ children }) => (
                  <h1 className="text-xl font-bold mt-4">{children}</h1>
                ),
                h2: ({ children }) => (
                  <h2 className="text-lg font-bold mt-3">{children}</h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-base font-bold mt-3">{children}</h3>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc pl-6 space-y-1">{children}</ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal pl-6 space-y-1">{children}</ol>
                ),
              }}
            >
              {reviewText}
            </ReactMarkdown>
          </div>
        ) : (
          <p className="text-gray-400 italic">
            Paste some code, pick a reviewer, and click "Get Review".
          </p>
        )}
      </div>

      <div className="flex justify-end mt-2">
        <button
          type="button"
          onClick={handleCopy}
          disabled={!reviewText || isBusy}
          className="px-4 py-2 rounded-md bg-gray-800 text-white text-sm hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          {justCopied ? "Copied!" : "Copy review"}
        </button>
      </div>
    </div>
  );
}
