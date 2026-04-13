// Sidebar listing past reviews (newest first).
// Click any item to load its full content into the main view.

import { REVIEWERS } from "../data/reviewers.js";

export type HistoryItem = {
  _id: string;
  reviewerId: string;
  createdAt: string;
};

type HistorySidebarProps = {
  items: HistoryItem[];
  onSelect: (id: string) => void;
};

// Cheap "time ago" helper. For a learning project this is enough — no need for a date lib.
function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function HistorySidebar({ items, onSelect }: HistorySidebarProps) {
  return (
    <aside className="w-64 bg-gray-50 border-l border-gray-200 p-4 overflow-y-auto">
      <h2 className="font-semibold text-gray-700 text-sm mb-3 uppercase tracking-wide">
        History
      </h2>

      {items.length === 0 ? (
        <p className="text-gray-400 text-sm italic">No reviews yet.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => {
            // Look up the reviewer's emoji + name from our local data.
            const reviewer = REVIEWERS.find((r) => r.id === item.reviewerId);
            return (
              <li key={item._id}>
                <button
                  type="button"
                  onClick={() => onSelect(item._id)}
                  className="w-full text-left p-2 rounded hover:bg-white hover:shadow-sm transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{reviewer?.emoji ?? "❓"}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-gray-900 truncate">
                        {reviewer?.name ?? item.reviewerId}
                      </div>
                      <div className="text-xs text-gray-500">
                        {timeAgo(item.createdAt)}
                      </div>
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
