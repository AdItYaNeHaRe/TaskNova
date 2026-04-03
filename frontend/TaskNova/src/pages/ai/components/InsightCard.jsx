import {
  ArrowUpCircle,
  AlertTriangle,
  Lightbulb,
  Star,
  Activity,
  X,
  Check,
  ChevronRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatRelativeDate } from "../../../utils/helpers";

/**
 * Get icon and colors based on insight type
 */
const getInsightIcon = (type) => {
  const iconProps = { className: "h-5 w-5" };

  switch (type) {
    case "priority_suggestion":
      return { Icon: ArrowUpCircle, color: "indigo", bgColor: "bg-indigo-100" };
    case "deadline_risk":
      return { Icon: AlertTriangle, color: "red", bgColor: "bg-red-100" };
    case "productivity_tip":
      return { Icon: Lightbulb, color: "amber", bgColor: "bg-amber-100" };
    case "recommendation":
      return { Icon: Star, color: "purple", bgColor: "bg-purple-100" };
    case "workload_warning":
      return { Icon: Activity, color: "orange", bgColor: "bg-orange-100" };
    default:
      return { Icon: Star, color: "gray", bgColor: "bg-gray-100" };
  }
};

/**
 * Get score color based on confidence
 */
const getScoreColor = (score) => {
  if (score >= 0.8) return "bg-green-500";
  if (score >= 0.6) return "bg-yellow-500";
  return "bg-red-500";
};

/**
 * Get type label text
 */
const getTypeLabel = (type) => {
  const labels = {
    priority_suggestion: "Priority",
    deadline_risk: "Deadline",
    productivity_tip: "Productivity",
    recommendation: "Recommended",
    workload_warning: "Workload",
  };
  return labels[type] || "Insight";
};

/**
 * InsightCard - Individual insight card with actions
 */
const InsightCard = ({
  insight,
  onDismiss,
  onMarkAsRead,
  isDismissing = false,
  isMarking = false,
}) => {
  const navigate = useNavigate();
  const { Icon, color, bgColor } = getInsightIcon(insight.insight_type);
  const typeLabel = getTypeLabel(insight.insight_type);
  const isUnread = !insight.is_read;

  // Color classes based on color name
  const colorClasses = {
    indigo: "text-indigo-600",
    red: "text-red-600",
    amber: "text-amber-600",
    purple: "text-purple-600",
    orange: "text-orange-600",
    gray: "text-gray-600",
  };

  const badgeColors = {
    indigo: "bg-indigo-100 text-indigo-700",
    red: "bg-red-100 text-red-700",
    amber: "bg-amber-100 text-amber-700",
    purple: "bg-purple-100 text-purple-700",
    orange: "bg-orange-100 text-orange-700",
    gray: "bg-gray-100 text-gray-700",
  };

  return (
    <div
      className={`group relative overflow-hidden rounded-xl border transition-all duration-200 ${
        isUnread
          ? "border-l-4 border-indigo-500 border-r border-gray-200 border-t border-b bg-indigo-50/30"
          : "border-gray-200 bg-white"
      } ${isDismissing ? "opacity-0" : "opacity-100"}`}
      style={
        isDismissing
          ? { transition: "opacity 200ms ease-out, transform 200ms ease-out" }
          : {}
      }
    >
      <div className="p-4">
        {/* Header: Icon, Type, Unread Badge */}
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div
              className={`mt-0.5 flex h-10 w-10 items-center justify-center rounded-full ${bgColor} flex-shrink-0`}
            >
              <Icon className={`h-5 w-5 ${colorClasses[color]}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    badgeColors[color]
                  }`}
                >
                  {typeLabel}
                </span>
                {isUnread && (
                  <span className="inline-flex h-2 w-2 rounded-full bg-indigo-600 flex-shrink-0" />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Message */}
        <p className="mb-3 text-sm leading-relaxed text-gray-900">
          {insight.message}
        </p>

        {/* Score Bar */}
        <div className="mb-4">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-medium text-gray-600">Confidence</span>
            <span className="text-gray-500">
              {Math.round(insight.score * 100)}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className={`h-full transition-all duration-300 ${getScoreColor(
                insight.score,
              )}`}
              style={{ width: `${insight.score * 100}%` }}
            />
          </div>
        </div>

        {/* Task Link if applicable */}
        {insight.task && (
          <div className="mb-3">
            <button
              onClick={() => navigate(`/tasks/${insight.task.id}`)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-700 transition-all hover:bg-gray-200"
            >
              <span className="truncate">{insight.task.title}</span>
              <ChevronRight className="h-3 w-3 flex-shrink-0" />
            </button>
          </div>
        )}

        {/* Timestamp */}
        <p className="mb-4 text-xs text-gray-500">
          {formatRelativeDate(insight.created_at)}
        </p>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onDismiss(insight.id)}
            disabled={isDismissing}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-gray-600 transition-all hover:bg-gray-100 disabled:opacity-50"
            title="Dismiss insight"
          >
            <X className="h-4 w-4" />
            <span className="hidden sm:inline">Dismiss</span>
          </button>
          {isUnread && (
            <button
              onClick={() => onMarkAsRead(insight.id)}
              disabled={isMarking}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-indigo-600 transition-all hover:bg-indigo-50 disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              <span className="hidden sm:inline">Mark as read</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default InsightCard;
