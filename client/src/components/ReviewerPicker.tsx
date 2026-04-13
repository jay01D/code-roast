// Card grid of available reviewers. Click one to select it.
// The selected card has a colored border so it's obvious which is active.

import { REVIEWERS } from "../data/reviewers.js";

type ReviewerPickerProps = {
  selectedId: string;
  onSelect: (id: string) => void;
  disabled: boolean;
};

export function ReviewerPicker({
  selectedId,
  onSelect,
  disabled,
}: ReviewerPickerProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {REVIEWERS.map((reviewer) => {
        const isSelected = reviewer.id === selectedId;

        // Tailwind classes change based on selected state.
        // Selected = blue border + light background.
        const cardClasses = isSelected
          ? "border-blue-500 bg-blue-50"
          : "border-gray-200 bg-white hover:border-gray-400";

        return (
          <button
            key={reviewer.id}
            type="button"
            onClick={() => onSelect(reviewer.id)}
            disabled={disabled}
            className={`text-left p-3 rounded-lg border-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${cardClasses}`}
          >
            <div className="text-2xl mb-1">{reviewer.emoji}</div>
            <div className="font-semibold text-gray-900 text-sm">
              {reviewer.name}
            </div>
            <div className="text-xs text-gray-500 mt-1">{reviewer.tagline}</div>
          </button>
        );
      })}
    </div>
  );
}
