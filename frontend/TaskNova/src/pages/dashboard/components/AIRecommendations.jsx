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
    <div className="h-6 bg-gray-200 rounded w-48 mb-6 shimmer" />
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-24 bg-gray-100 rounded-lg shimmer animate-fade-in-stagger"
          style={{
            animationDelay: `${i * 0.08}s`,
          }}
        />
      ))}
    </div>
    <div className="text-xs text-gray-500 mt-4 text-center animate-fade-in">
      Fetching AI recommendations...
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
              className="group relative bg-white rounded-lg border border-indigo-100 p-4 hover-scale overflow-hidden transition-all duration-200 hover:shadow-lg hover:border-indigo-200 animate-slide-up"
              style={{
                animationDelay: `${index * 0.08}s`,
              }}
            >
              {/* Gradient accent background */}
              <div className="absolute -top-8 -right-8 w-32 h-32 bg-gradient-to-br from-indigo-50 to-indigo-100 opacity-0 group-hover:opacity-100 rounded-full blur-2xl transition-opacity duration-300 -z-10" />

              {/* Left border accent with confidence color */}
              <div
                className="absolute left-0 top-0 bottom-0 w-1 rounded-l-lg transition-all duration-300"
                style={{
                  backgroundColor: getPriorityScoreColor(
                    task.ai_priority_score || 0,
                  ),
                  opacity: 0.7,
                }}
              />

              <div className="relative z-10">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate group-hover:text-indigo-600 transition-colors">
                      {truncateText(task.title, 40)}
                    </p>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <Badge
                        variant={getPriorityBadgeVariant(task.priority)}
                        style="soft"
                        size="sm"
                      >
                        {getPriorityLabel(task.priority)}
                      </Badge>
                      <span className="text-xs text-gray-500">
                        {formatRelativeDate(task.due_date)}
                      </span>
                    </div>
                  </div>
                  {/* AI Confidence Badge */}
                  <div className="flex flex-col items-end gap-1">
                    <div className="text-xs font-semibold text-indigo-600 px-2 py-1 bg-indigo-50 rounded-full group-hover:bg-indigo-100 transition-colors animate-pulse-accent">
                      {(task.ai_priority_score || 0).toFixed(0)}%
                    </div>
                  </div>
                </div>

                {/* AI Priority Score Bar with label */}
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-gray-600">
                      AI Match
                    </span>
                    <span className="text-xs text-gray-500">
                      {task.ai_priority_score?.toFixed(2) || 0}
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 rounded-full ${getPriorityScoreColor(
                        task.ai_priority_score || 0,
                      )}`}
                      style={{
                        width: `${Math.min((task.ai_priority_score || 0) * 100, 100)}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Start Task Button with ripple effect */}
                <div>
                  <button
                    onClick={() => navigate(`/tasks/${task.id}`)}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-lg hover:shadow-md hover:from-indigo-600 hover:to-indigo-700 active:scale-95 transition-all duration-150 text-sm font-medium"
                  >
                    Start Task
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-12 text-center animate-fade-in">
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
