import { useState } from "react";
import {
  TrendingUp,
  BarChart3,
  Brain,
  CheckSquare,
  AlertTriangle,
} from "lucide-react";
import { usePageTitle } from "../../hooks/usePageTitle";
import useDashboard from "../../hooks/useDashboard";
import Button from "../../components/ui/Button";
import SectionHeader from "../../components/ui/SectionHeader";
import { SkeletonDashboard } from "../../components/ui/Skeleton";
import * as aiService from "../../services/aiService";
import toast from "react-hot-toast";

// Dashboard components
import StatsRow from "./components/StatsRow";
import CompletionTrendChart from "./components/CompletionTrendChart";
import CategoryBreakdownChart from "./components/CategoryBreakdownChart";
import PriorityChart from "./components/PriorityChart";
import WorkloadIndicator from "./components/WorkloadIndicator";
import AIRecommendations from "./components/AIRecommendations";
import UpcomingTasks from "./components/UpcomingTasks";
import OverdueTasks from "./components/OverdueTasks";

const ErrorCard = ({ message }) => (
  <div className="bg-red-50 border border-red-200 rounded-xl p-6">
    <p className="text-red-800 font-medium">Error loading dashboard</p>
    <p className="text-red-700 text-sm mt-1">{message}</p>
  </div>
);

const DashboardPage = () => {
  usePageTitle();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const {
    summary,
    trend,
    categoryBreakdown,
    priorityDistribution,
    recommendations,
    upcomingTasks,
    overdueTasks,
    workload,
    isLoading,
    isFetching,
    refetchAll,
  } = useDashboard();

  const handleRunAnalysis = async () => {
    try {
      setIsAnalyzing(true);
      await aiService.runAnalysis();
      toast.success("AI analysis complete! ✨");
      await refetchAll();
    } catch (error) {
      toast.error("Failed to run analysis");
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const todayDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="flex-1 overflow-auto bg-gray-50">
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">
              Dashboard
            </h1>
            <p className="text-gray-600 mt-1">{todayDate}</p>
          </div>
          <Button
            variant="primary"
            onClick={handleRunAnalysis}
            isLoading={isAnalyzing}
          >
            ✨ Run AI Analysis
          </Button>
        </div>

        {/* Loading State */}
        {isLoading && <SkeletonDashboard />}

        {/* Main Content */}
        {!isLoading && (
          <>
            {/* Stats Row */}
            {summary ? (
              <div className="mb-8">
                <StatsRow data={summary} isLoading={false} />
              </div>
            ) : (
              <ErrorCard message="Unable to load dashboard statistics" />
            )}

            {/* Charts Row */}
            <div className="mb-8">
              <SectionHeader
                icon={TrendingUp}
                title="Analytics"
                subtitle="Track task completion and performance metrics"
                status="● Live"
                statusVariant="success"
              />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Completion Trend */}
              <CompletionTrendChart />

              {/* Category Breakdown */}
              <CategoryBreakdownChart
                data={categoryBreakdown}
                isLoading={false}
              />
            </div>

            {/* Priority & Workload Row */}
            <div className="mb-8">
              <SectionHeader
                icon={BarChart3}
                title="Workload Overview"
                subtitle="Current priorities and task distribution"
              />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Priority Chart */}
              <PriorityChart data={priorityDistribution} isLoading={false} />

              {/* Workload Indicator */}
              {workload && (
                <div>
                  <WorkloadIndicator data={workload} />
                </div>
              )}
            </div>

            {/* Bottom Row: Recommendations + Tasks */}
            <div className="mb-8">
              <SectionHeader
                icon={Brain}
                title="AI Insights & Tasks"
                subtitle="Personalized recommendations and task list"
                status="Updated 2m ago"
                statusVariant="info"
              />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* AI Recommendations */}
              <div className="lg:col-span-1">
                <AIRecommendations data={recommendations} isLoading={false} />
              </div>

              {/* Upcoming Tasks + Overdue */}
              <div className="lg:col-span-2 space-y-6">
                <UpcomingTasks
                  data={upcomingTasks}
                  isLoading={false}
                  onTaskUpdate={refetchAll}
                />
                <OverdueTasks
                  data={overdueTasks}
                  isLoading={false}
                  onTaskUpdate={refetchAll}
                />
              </div>
            </div>
          </>
        )}

        {/* Refresh Indicator */}
        {isFetching && !isLoading && (
          <div className="fixed bottom-6 right-6 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
            Refreshing...
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
