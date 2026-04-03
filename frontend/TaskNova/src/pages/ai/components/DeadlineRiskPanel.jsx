import { Radar, CheckCircle, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import EmptyState from "../../../components/ui/EmptyState";

/**
 * Get risk level colors
 */
const getRiskLevelColor = (level) => {
  switch (level) {
    case "critical":
      return {
        badge: "bg-red-100 text-red-700",
        bar: "bg-red-500",
        width: "100%",
      };
    case "high":
      return {
        badge: "bg-orange-100 text-orange-700",
        bar: "bg-orange-500",
        width: "75%",
      };
    case "medium":
      return {
        badge: "bg-yellow-100 text-yellow-700",
        bar: "bg-yellow-500",
        width: "50%",
      };
    default:
      return {
        badge: "bg-gray-100 text-gray-700",
        bar: "bg-gray-500",
        width: "25%",
      };
  }
};

/**
 * Get days remaining text and color
 */
const getDaysText = (daysRemaining) => {
  if (daysRemaining < 0) {
    const overdueDays = Math.abs(daysRemaining);
    return {
      text: `${overdueDays} day${overdueDays !== 1 ? "s" : ""} overdue`,
      color: "text-red-600 font-semibold",
    };
  }
  if (daysRemaining === 0) {
    return { text: "Due today!", color: "text-red-600 font-bold" };
  }
  return {
    text: `Due in ${daysRemaining} day${daysRemaining !== 1 ? "s" : ""}`,
    color: "text-green-600",
  };
};

/**
 * DeadlineRiskPanel - Shows tasks at deadline risk
 */
const DeadlineRiskPanel = ({ risks, isLoading }) => {
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <LoadingSpinner />
      </div>
    );
  }

  // Sort: critical first, then high, then medium
  const sortedRisks = [...(risks || [])].sort((a, b) => {
    const order = { critical: 0, high: 1, medium: 2 };
    return (order[a.risk_level] ?? 3) - (order[b.risk_level] ?? 3);
  });

  const criticalCount = sortedRisks.filter(
    (r) => r.risk_level === "critical" || r.risk_level === "high",
  ).length;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
            <Radar className="h-5 w-5 text-red-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">
            Deadline Risk Radar
          </h3>
        </div>
      </div>

      {sortedRisks.length > 0 && criticalCount > 0 && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 border border-red-100">
          <p className="text-sm font-medium text-red-700">
            ⚠️ {criticalCount} task{criticalCount !== 1 ? "s" : ""} at risk
          </p>
        </div>
      )}

      {sortedRisks.length === 0 ? (
        <div className="mb-4">
          <EmptyState
            icon={CheckCircle}
            title="No deadline risks detected"
            description="You're on track! Keep up the great work."
            variant="compact"
          />
        </div>
      ) : (
        <div className="mb-4 space-y-3">
          {sortedRisks.map((risk) => {
            const colors = getRiskLevelColor(risk.risk_level);
            const daysInfo = getDaysText(risk.days_remaining);

            return (
              <div
                key={risk.task_id}
                className="rounded-lg border border-gray-100 p-3"
              >
                {/* Task Title */}
                <button
                  onClick={() => navigate(`/tasks/${risk.task_id}`)}
                  className="mb-2 flex items-center justify-between gap-2 text-left hover:text-indigo-600 transition-colors w-full"
                >
                  <span className="font-medium text-gray-900 truncate text-sm sm:text-base">
                    {risk.task_title}
                  </span>
                  <ExternalLink className="h-4 w-4 flex-shrink-0 text-gray-400 hover:text-indigo-600" />
                </button>

                {/* Risk Badge & Days */}
                <div className="mb-2 flex items-center justify-between gap-2 text-xs sm:text-sm">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 font-medium ${colors.badge}`}
                  >
                    {risk.risk_level.charAt(0).toUpperCase() +
                      risk.risk_level.slice(1)}{" "}
                    Risk
                  </span>
                  <span className={`font-medium ${daysInfo.color}`}>
                    {daysInfo.text}
                  </span>
                </div>

                {/* Urgency Bar */}
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                  <div
                    className={`h-full transition-all duration-300 ${colors.bar}`}
                    style={{ width: colors.width }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {sortedRisks.length > 0 && (
        <button
          onClick={() => navigate("/tasks?status=todo&ordering=due_date")}
          className="w-full rounded-lg px-4 py-2 text-center text-sm font-medium text-indigo-600 hover:bg-indigo-50 transition-colors"
        >
          View overdue tasks
        </button>
      )}
    </div>
  );
};

export default DeadlineRiskPanel;
