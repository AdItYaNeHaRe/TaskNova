import { Activity } from "lucide-react";
import LoadingSpinner from "../../../components/common/LoadingSpinner";

/**
 * Get workload level colors and text
 */
const getWorkloadColors = (level) => {
  switch (level.toLowerCase()) {
    case "low":
      return {
        arcColor: "#10b981",
        adviceColor: "bg-green-50 border-green-200 text-green-700",
        advice: "Great! You have capacity to take on more tasks.",
      };
    case "moderate":
      return {
        arcColor: "#eab308",
        adviceColor: "bg-yellow-50 border-yellow-200 text-yellow-700",
        advice: "You're well balanced. Keep up the momentum.",
      };
    case "high":
      return {
        arcColor: "#f97316",
        adviceColor: "bg-orange-50 border-orange-200 text-orange-700",
        advice: "Consider delegating or pushing back some deadlines.",
      };
    case "overloaded":
      return {
        arcColor: "#ef4444",
        adviceColor: "bg-red-50 border-red-200 text-red-700",
        advice: "Warning: You may be overwhelmed. Prioritize ruthlessly.",
      };
    default:
      return {
        arcColor: "#9ca3af",
        adviceColor: "bg-gray-50 border-gray-200 text-gray-700",
        advice: "No workload data available.",
      };
  }
};

/**
 * WorkloadPanel - Shows current workload with gauge
 */
const WorkloadPanel = ({ workload, isLoading }) => {
  if (isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <LoadingSpinner />
      </div>
    );
  }

  if (!workload) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-gray-500">
        No workload data available
      </div>
    );
  }

  const colors = getWorkloadColors(workload.level);
  const score = Math.round((workload.score || 0) * 100);

  // SVG arc gauge
  const radius = 45;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference * (1 - workload.score);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100">
          <Activity className="h-5 w-5 text-orange-600" />
        </div>
        <h3 className="text-lg font-bold text-gray-900">Current Workload</h3>
      </div>

      {/* Gauge Visualization */}
      <div className="mb-6 flex flex-col items-center justify-center">
        <div className="relative h-32 w-32 flex items-center justify-center">
          <svg
            className="transform -rotate-90"
            width="160"
            height="160"
            viewBox="0 0 160 160"
          >
            {/* Background circle */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="8"
              strokeDasharray={`${circumference} ${circumference}`}
              strokeLinecap="round"
            />
            {/* Progress circle */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={colors.arcColor}
              strokeWidth="8"
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-500"
            />
          </svg>

          {/* Center content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-3xl font-bold text-gray-900">{score}</div>
            <div className="text-xs text-gray-500 mt-1">Score</div>
          </div>
        </div>

        {/* Level label */}
        <div className="mt-4 text-center">
          <p className="text-xl font-bold text-gray-900">
            {workload.level.charAt(0).toUpperCase() +
              workload.level.slice(1).toLowerCase()}
          </p>
        </div>
      </div>

      {/* Description */}
      {workload.description && (
        <p className="mb-4 text-center text-sm text-gray-600">
          {workload.description}
        </p>
      )}

      {/* Advice Box */}
      <div
        className={`rounded-lg border p-3 text-sm font-medium ${colors.adviceColor}`}
      >
        {colors.advice}
      </div>
    </div>
  );
};

export default WorkloadPanel;
