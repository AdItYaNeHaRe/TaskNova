import { Lightbulb, X } from "lucide-react";
import { useState } from "react";

/**
 * ProductivityTipCard - Shows today's productivity tip
 * Displays the most recent productivity_tip insight
 */
const ProductivityTipCard = ({ tip, onDismiss }) => {
  const [isDismissed, setIsDismissed] = useState(false);

  if (!tip || isDismissed) return null;

  const handleDismiss = () => {
    setIsDismissed(true);
    if (onDismiss) {
      onDismiss(tip.id);
    }
  };

  return (
    <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1">
          <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 flex-shrink-0">
            <Lightbulb className="h-5 w-5 text-amber-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-gray-900">
              Today's Productivity Tip
            </h3>
            <p className="mt-1 text-sm text-gray-700 leading-relaxed">
              {tip.message}
            </p>
          </div>
        </div>
        <button
          onClick={handleDismiss}
          className="mt-1 flex-shrink-0 rounded-md p-1 text-amber-600 hover:bg-amber-100 transition-colors"
          aria-label="Dismiss tip"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

export default ProductivityTipCard;
