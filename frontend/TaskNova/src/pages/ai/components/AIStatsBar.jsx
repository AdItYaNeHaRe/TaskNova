import { Brain, Bell, AlertTriangle, Activity } from "lucide-react";

/**
 * AIStatsBar - Horizontal bar showing key AI statistics
 * Displays: Total Insights, Unread, At Risk Tasks, Workload Level
 */
const AIStatsBar = ({
  totalInsights = 0,
  unreadCount = 0,
  atRiskCount = 0,
  workloadLevel = "moderate",
  isLoading = false,
}) => {
  const stats = [
    {
      icon: Brain,
      label: "Total Insights",
      value: totalInsights,
      color: "text-indigo-600",
      bgColor: "bg-indigo-100",
    },
    {
      icon: Bell,
      label: "Unread",
      value: unreadCount,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      icon: AlertTriangle,
      label: "At Risk",
      value: atRiskCount,
      color: "text-red-600",
      bgColor: "bg-red-100",
    },
    {
      icon: Activity,
      label: "Workload",
      value:
        workloadLevel?.charAt(0).toUpperCase() + workloadLevel?.slice(1) ||
        "N/A",
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
  ];

  return (
    <div className="mb-6 grid gap-3 grid-cols-2 sm:grid-cols-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div
            key={index}
            className={`rounded-lg ${stat.bgColor} px-3 py-3 sm:px-4 sm:py-3 transition-opacity ${
              isLoading ? "opacity-50" : "opacity-100"
            }`}
          >
            <div className="flex items-center gap-2">
              <Icon
                className={`h-4 w-4 sm:h-5 sm:w-5 ${stat.color} flex-shrink-0`}
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-medium text-gray-600">
                  {stat.label}
                </p>
                <p className={`text-lg sm:text-xl font-bold ${stat.color}`}>
                  {stat.value}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AIStatsBar;
