import { Brain } from "lucide-react";
import { useState, useEffect } from "react";
import usePageTitle from "../../hooks/usePageTitle";
import {
  useInsightsList,
  useRecommendations,
  useDeadlineRisk,
  useWorkload,
  useRunAnalysis,
  useDismissInsight,
} from "../../hooks/useAI";
import AIStatsBar from "./components/AIStatsBar";
import ProductivityTipCard from "./components/ProductivityTipCard";
import InsightsList from "./components/InsightsList";
import DeadlineRiskPanel from "./components/DeadlineRiskPanel";
import WorkloadPanel from "./components/WorkloadPanel";
import RecommendationsPanel from "./components/RecommendationsPanel";
import Button from "../../components/ui/Button";

/**
 * AIInsightsPage - Main AI Insights dashboard
 * Shows personalized productivity intelligence with insights, risks, workload, and recommendations
 */
const AIInsightsPage = () => {
  usePageTitle("AI Insights");

  const [lastAnalyzed, setLastAnalyzed] = useState(null);

  // Fetch all data in parallel
  const insightsQuery = useInsightsList();
  const recommendationsQuery = useRecommendations();
  const deadlineRiskQuery = useDeadlineRisk();
  const workloadQuery = useWorkload();
  const runAnalysisMutation = useRunAnalysis();
  const dismissInsightMutation = useDismissInsight();

  // Get productivity tip
  const productivityTip =
    insightsQuery.data?.find((i) => i.insight_type === "productivity_tip") ||
    null;

  // Calculate unread count
  const unreadCount = insightsQuery.data?.filter((i) => !i.is_read).length || 0;

  // Calculate at-risk count
  const atRiskCount =
    deadlineRiskQuery.data?.filter(
      (r) => r.risk_level === "critical" || r.risk_level === "high",
    ).length || 0;

  // Handle run analysis
  const handleRunAnalysis = async () => {
    try {
      await runAnalysisMutation.mutateAsync();
      setLastAnalyzed(new Date());
    } catch (error) {
      console.error("Analysis failed:", error);
    }
  };

  // Format last analyzed time
  const lastAnalyzedText = lastAnalyzed
    ? `Last analyzed ${lastAnalyzed.toLocaleTimeString()}`
    : "Never analyzed";

  const isLoading =
    insightsQuery.isLoading ||
    recommendationsQuery.isLoading ||
    deadlineRiskQuery.isLoading ||
    workloadQuery.isLoading;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-100">
              <Brain className="h-6 w-6 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">AI Insights</h1>
              <p className="text-gray-600 mt-1">
                Your personalized productivity intelligence
              </p>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="text-right">
              <p className="text-xs sm:text-sm text-gray-600">
                {lastAnalyzedText}
              </p>
            </div>
            <Button
              onClick={handleRunAnalysis}
              disabled={runAnalysisMutation.isPending}
              className="flex items-center justify-center gap-2 whitespace-nowrap"
            >
              {runAnalysisMutation.isPending ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-white" />
                  Analyzing...
                </>
              ) : (
                "Run Full Analysis"
              )}
            </Button>
          </div>
        </div>

        {/* Stats Bar */}
        <AIStatsBar
          totalInsights={insightsQuery.data?.length || 0}
          unreadCount={unreadCount}
          atRiskCount={atRiskCount}
          workloadLevel={workloadQuery.data?.level}
          isLoading={isLoading}
        />

        {/* Productivity Tip (if available) */}
        {productivityTip && (
          <ProductivityTipCard
            tip={productivityTip}
            onDismiss={(insightId) => dismissInsightMutation.mutate(insightId)}
          />
        )}

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column: Insights + Deadline Risk */}
          <div className="lg:col-span-2 space-y-6">
            {/* Insights List */}
            <InsightsList
              insights={insightsQuery.data || []}
              isLoading={insightsQuery.isLoading}
              unreadCount={unreadCount}
            />

            {/* Deadline Risk Panel */}
            <DeadlineRiskPanel
              risks={deadlineRiskQuery.data || []}
              isLoading={deadlineRiskQuery.isLoading}
            />
          </div>

          {/* Right Column: Workload + Recommendations */}
          <div className="space-y-6">
            {/* Workload Panel */}
            <WorkloadPanel
              workload={workloadQuery.data}
              isLoading={workloadQuery.isLoading}
            />

            {/* Recommendations Panel */}
            <RecommendationsPanel
              recommendations={recommendationsQuery.data || []}
              isLoading={recommendationsQuery.isLoading}
              onRefresh={() => recommendationsQuery.refetch()}
              isRefreshing={recommendationsQuery.isFetching}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIInsightsPage;
