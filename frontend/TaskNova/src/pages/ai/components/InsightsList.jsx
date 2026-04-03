import { CheckCircle2, Brain } from "lucide-react";
import { useState } from "react";
import InsightCard from "./InsightCard";
import { useMarkInsightRead, useDismissInsight } from "../../../hooks/useAI";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import EmptyState from "../../../components/ui/EmptyState";

const FILTER_TABS = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "priority_suggestion", label: "Priority" },
  { key: "deadline_risk", label: "Deadline" },
  { key: "productivity_tip", label: "Productivity" },
  { key: "workload_warning", label: "Workload" },
];

/**
 * InsightsList - Filterable list of insights
 */
const InsightsList = ({ insights, isLoading, unreadCount }) => {
  const [activeTab, setActiveTab] = useState("all");
  const markInsightReadMutation = useMarkInsightRead();
  const dismissInsightMutation = useDismissInsight();

  if (isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <LoadingSpinner />
      </div>
    );
  }

  // Filter insights based on active tab
  let filteredInsights = insights || [];

  if (activeTab === "unread") {
    filteredInsights = filteredInsights.filter((i) => !i.is_read);
  } else if (activeTab !== "all") {
    filteredInsights = filteredInsights.filter(
      (i) => i.insight_type === activeTab,
    );
  }

  // Sort: unread first, then by created_at descending
  filteredInsights = [...filteredInsights].sort((a, b) => {
    if (a.is_read !== b.is_read) {
      return a.is_read ? 1 : -1;
    }
    return new Date(b.created_at) - new Date(a.created_at);
  });

  const handleMarkAsRead = (insightId) => {
    markInsightReadMutation.mutate(insightId);
  };

  const handleMarkAllAsRead = () => {
    const unreadInsights = (insights || []).filter((i) => !i.is_read);
    unreadInsights.forEach((insight) => {
      markInsightReadMutation.mutate(insight.id);
    });
  };

  const handleDismiss = (insightId) => {
    dismissInsightMutation.mutate(insightId);
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
      {/* Header */}
      <div className="border-b border-gray-200 p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">
              Your Insights
            </h2>
            {unreadCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-3 py-1 text-sm font-semibold text-indigo-700">
                {unreadCount} new
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              disabled={markInsightReadMutation.isPending}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium text-indigo-600 transition-all hover:bg-indigo-50 disabled:opacity-50"
              title="Mark all as read"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span className="hidden sm:inline">Mark all as read</span>
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex overflow-x-auto gap-1 -mx-4 sm:-mx-6 px-4 sm:px-6 pb-2">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-all ${
                activeTab === tab.key
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Insights List */}
      <div className="p-4 sm:p-6">
        {filteredInsights.length === 0 ? (
          <EmptyState
            icon={Brain}
            title={activeTab === "unread" ? "All caught up!" : "No insights"}
            description={
              activeTab === "unread"
                ? "You have no unread insights. Great job!"
                : "Run an AI analysis to get personalized insights"
            }
            variant="compact"
          />
        ) : (
          <div className="space-y-3">
            {filteredInsights.map((insight) => (
              <InsightCard
                key={insight.id}
                insight={insight}
                onDismiss={handleDismiss}
                onMarkAsRead={handleMarkAsRead}
                isDismissing={dismissInsightMutation.isPending}
                isMarking={markInsightReadMutation.isPending}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default InsightsList;
