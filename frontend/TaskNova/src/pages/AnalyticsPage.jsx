import { useState } from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { useExport } from "../hooks/useExport";
import {
  useAnalyticsOverview,
  useCompletionTrend,
  useCategoryPerformance,
  usePriorityDistribution,
  usePeakHours,
  useStreak,
  useDailyReports,
} from "../hooks/useAnalytics";

// Import components
import AnalyticsHeader from "../components/analytics/AnalyticsHeader";
import AnalyticsSummaryCards from "../components/analytics/AnalyticsSummaryCards";
import CompletionTrendChart from "../components/analytics/CompletionTrendChart";
import CategoryPerformanceChart from "../components/analytics/CategoryPerformanceChart";
import PriorityDistributionChart from "../components/analytics/PriorityDistributionChart";
import PeakHoursChart from "../components/analytics/PeakHoursChart";
import StreakCard from "../components/analytics/StreakCard";
import DailyReportTable from "../components/analytics/DailyReportTable";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ExportButton from "../components/export/ExportButton";
import ExportModal from "../components/export/ExportModal";
import ExportProgressToast from "../components/export/ExportProgressToast";

const AnalyticsPage = () => {
  usePageTitle("Analytics");
  const [period, setPeriod] = useState(30);
  const [reportsPage, setReportsPage] = useState(1);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  // Fetch all analytics data
  const overview = useAnalyticsOverview(period);
  const trend = useCompletionTrend(period);
  const categories = useCategoryPerformance(period);
  const priority = usePriorityDistribution(period);
  const peakHours = usePeakHours(period);
  const streak = useStreak();
  const dailyReports = useDailyReports(period, reportsPage);
  const { status, filename, exportAnalytics, isExporting } = useExport();

  const isLoading =
    overview.isLoading ||
    trend.isLoading ||
    categories.isLoading ||
    priority.isLoading ||
    peakHours.isLoading ||
    streak.isLoading;

  const isError =
    overview.isError ||
    trend.isError ||
    categories.isError ||
    priority.isError ||
    peakHours.isError ||
    streak.isError;

  if (isError) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <h2 className="text-red-900 font-semibold mb-2">
            Error Loading Analytics
          </h2>
          <p className="text-red-700">
            There was an error loading your analytics data. Please try again
            later.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {isLoading ? (
        <div className="flex items-center justify-center h-96">
          <LoadingSpinner />
        </div>
      ) : (
        <>
          {/* Header with Export */}
          <div className="flex items-center justify-between mb-8">
            <AnalyticsHeader period={period} onPeriodChange={setPeriod} />
            <ExportButton
              type="analytics"
              onClick={() => setExportModalOpen(true)}
              isLoading={isExporting}
            />
          </div>

          {/* Summary Cards */}
          <AnalyticsSummaryCards
            data={overview.data}
            isLoading={overview.isLoading}
          />

          {/* Completion Trend */}
          <CompletionTrendChart data={trend.data} isLoading={trend.isLoading} />

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Category Performance */}
            <CategoryPerformanceChart
              data={categories.data}
              isLoading={categories.isLoading}
            />

            {/* Priority Distribution */}
            <PriorityDistributionChart
              data={priority.data}
              isLoading={priority.isLoading}
            />
          </div>

          {/* Peak Hours */}
          <PeakHoursChart
            data={peakHours.data}
            isLoading={peakHours.isLoading}
          />

          {/* Streak and Reports Row */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-8">
            <div className="lg:col-span-1">
              <StreakCard data={streak.data} isLoading={streak.isLoading} />
            </div>
          </div>

          {/* Daily Reports Table */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Daily Reports
            </h2>
            <DailyReportTable
              data={dailyReports.data}
              isLoading={dailyReports.isLoading}
              onPageChange={setReportsPage}
              currentPage={reportsPage}
            />
          </div>

          {/* Export Modal */}
          <ExportModal
            isOpen={exportModalOpen}
            onClose={() => setExportModalOpen(false)}
            type="analytics"
            onExport={exportAnalytics}
            isExporting={isExporting}
          />

          {/* Export Progress Toast */}
          {status && (
            <ExportProgressToast
              status={status}
              filename={filename}
              onDismiss={() => {}}
            />
          )}
        </>
      )}
    </div>
  );
};

export default AnalyticsPage;
