import { Zap, Play, ExternalLink, RotateCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import taskService from "../../../services/taskService";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import EmptyState from "../../../components/ui/EmptyState";
import { formatRelativeDate } from "../../../utils/helpers";

/**
 * Get priority score color and label
 */
const getPriorityLabel = (score) => {
  if (score >= 0.9) {
    return { label: "Critical", color: "bg-red-100 text-red-700" };
  }
  if (score >= 0.7) {
    return { label: "High", color: "bg-orange-100 text-orange-700" };
  }
  if (score >= 0.5) {
    return { label: "Medium", color: "bg-blue-100 text-blue-700" };
  }
  return { label: "Low", color: "bg-green-100 text-green-700" };
};

/**
 * RecommendationsPanel - Shows AI-selected recommended tasks
 */
const RecommendationsPanel = ({
  recommendations,
  isLoading,
  onRefresh,
  isRefreshing,
}) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Mutation to start a task
  const startTaskMutation = useMutation({
    mutationFn: (taskId) =>
      taskService.updateTask(taskId, { status: "in_progress" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      // Could show toast here
    },
  });

  if (isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <LoadingSpinner />
      </div>
    );
  }

  const recs = recommendations || [];

  return (
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
      {/* Header */}
      <div className="border-b border-gray-200 p-4 sm:p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100">
            <Zap className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              Recommended Next
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              AI-selected tasks you should work on right now
            </p>
          </div>
        </div>
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
          title="Refresh recommendations"
        >
          <RotateCw
            className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
          />
        </button>
      </div>

      {/* Recommendations List */}
      <div className="p-4 sm:p-6">
        {recs.length === 0 ? (
          <EmptyState
            icon={Zap}
            title="No recommendations yet"
            description="Run an AI analysis to get started."
            variant="compact"
          />
        ) : (
          <div className="space-y-3">
            {recs.slice(0, 5).map((rec, index) => {
              const priority = getPriorityLabel(rec.ai_priority_score || 0);

              return (
                <div
                  key={rec.id}
                  className="rounded-lg border border-gray-100 bg-gradient-to-r from-transparent to-indigo-50/20 p-4 hover:border-indigo-200 transition-colors"
                >
                  {/* Rank and Title */}
                  <div className="mb-2 flex items-start gap-3">
                    <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 text-sm sm:text-base truncate">
                        {rec.title}
                      </h4>
                    </div>
                  </div>

                  {/* Priority Score & Category */}
                  <div className="mb-2 flex items-center flex-wrap gap-2">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${priority.color}`}
                    >
                      {priority.label} Priority
                    </span>
                    {rec.category && (
                      <span className="text-xs text-gray-500">
                        {rec.category}
                      </span>
                    )}
                  </div>

                  {/* Due Date */}
                  {rec.due_date && (
                    <p className="mb-3 text-xs sm:text-sm text-gray-600">
                      Due {formatRelativeDate(rec.due_date)}
                    </p>
                  )}

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => startTaskMutation.mutate(rec.id)}
                      disabled={startTaskMutation.isPending}
                      className="flex flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs sm:text-sm font-medium text-white transition-all hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <Play className="h-4 w-4" />
                      <span className="hidden sm:inline">Start Now</span>
                      <span className="sm:hidden">Start</span>
                    </button>
                    <button
                      onClick={() => navigate(`/tasks/${rec.id}`)}
                      className="flex-1 sm:flex-none rounded-lg border border-gray-300 px-3 py-1.5 text-xs sm:text-sm font-medium text-gray-700 transition-all hover:bg-gray-50"
                    >
                      <span className="flex items-center justify-center gap-1.5">
                        <ExternalLink className="h-4 w-4" />
                        <span className="hidden sm:inline">View</span>
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecommendationsPanel;
