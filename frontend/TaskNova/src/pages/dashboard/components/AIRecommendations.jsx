import { Brain, RefreshCw, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import Badge from "../../../components/ui/Badge";
import Button from "../../../components/ui/Button";
import {
  formatRelativeDate,
  truncateText,
  getPriorityLabel,
} from "../../../utils/helpers";

const RecommendationsSkeleton = () => (
  <div className="bg-white rounded-xl border border-gray-200 p-6">
    <div className="h-6 bg-gray-200 rounded w-48 mb-6 animate-pulse" />
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-24 bg-gray-100 rounded-lg animate-pulse" />
      ))}
    </div>
  </div>
);

const AIRecommendations = ({ data, isLoading }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["ai-recommendations"] });
  };

  if (isLoading) return <RecommendationsSkeleton />;

  const recommendations = (data || []).slice(0, 5);

  const getPriorityBadgeVariant = (priority) => {
    const variants = {
      low: "info",
      medium: "warning",
      high: "warning",
      urgent: "danger",
    };
    return variants[priority] || "info";
  };

  const getPriorityScoreColor = (score) => {
    if (score >= 0.8) return "bg-red-500";
    if (score >= 0.6) return "bg-orange-500";
    if (score >= 0.4) return "bg-yellow-500";
    return "bg-blue-500";
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-indigo-600" />
          <h3 className="text-lg font-semibold text-gray-900">
            AI Recommendations
          </h3>
        </div>
        <button
          onClick={handleRefresh}
          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          title="Refresh recommendations"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {recommendations.length > 0 ? (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {recommendations.map((task, index) => (
            <div
              key={index}
              className="border border-gray-100 rounded-lg p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {truncateText(task.title, 40)}
                  </p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <Badge
                      variant={getPriorityBadgeVariant(task.priority)}
                      size="sm"
                    >
                      {getPriorityLabel(task.priority)}
                    </Badge>
                    <span className="text-xs text-gray-600">
                      {formatRelativeDate(task.due_date)}
                    </span>
                  </div>
                </div>
              </div>

              {/* AI Priority Score Bar */}
              <div className="mb-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-600">AI Priority</span>
                  <span className="text-xs font-semibold text-gray-900">
                    {task.ai_priority_score?.toFixed(2) || 0}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${getPriorityScoreColor(
                      task.ai_priority_score || 0,
                    )}`}
                    style={{
                      width: `${Math.min((task.ai_priority_score || 0) * 100, 100)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Start Task Button */}
              <div>
                <button
                  onClick={() => navigate(`/tasks/${task.id}`)}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors text-sm font-medium"
                >
                  Start Task
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-12 text-center">
          <Brain className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 text-sm mb-3">
            Run AI analysis to get personalized recommendations
          </p>
          <p className="text-xs text-gray-500">
            Our AI will analyze your tasks and prioritize them intelligently
          </p>
        </div>
      )}
    </div>
  );
};

export default AIRecommendations;
