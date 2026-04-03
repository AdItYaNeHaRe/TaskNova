import { useQuery } from "@tanstack/react-query";
import {
  getAnalyticsOverview,
  getDashboardSummary,
  getCompletionTrend,
  getCategoryPerformance,
  getPriorityDistribution,
  getPeakHours,
  getStreak,
  getDailyReports,
} from "../services/analyticsService";

const STALE_TIME = 5 * 60 * 1000; // 5 minutes

/**
 * Get analytics overview (summary metrics)
 */
export const useAnalyticsOverview = (period = 30) => {
  return useQuery({
    queryKey: ["analyticsOverview", period],
    queryFn: () => getAnalyticsOverview(period),
    staleTime: STALE_TIME,
    gcTime: 10 * 60 * 1000,
  });
};

/**
 * Get dashboard summary (combined metrics)
 */
export const useDashboardSummary = () => {
  return useQuery({
    queryKey: ["dashboardSummary"],
    queryFn: getDashboardSummary,
    staleTime: STALE_TIME,
    gcTime: 10 * 60 * 1000,
  });
};

/**
 * Get completion trend (line chart data)
 */
export const useCompletionTrend = (period = 30) => {
  return useQuery({
    queryKey: ["completionTrend", period],
    queryFn: () => getCompletionTrend(period),
    staleTime: STALE_TIME,
    gcTime: 10 * 60 * 1000,
  });
};

/**
 * Get category performance (bar chart data)
 */
export const useCategoryPerformance = (period = 30) => {
  return useQuery({
    queryKey: ["categoryPerformance", period],
    queryFn: () => getCategoryPerformance(period),
    staleTime: STALE_TIME,
    gcTime: 10 * 60 * 1000,
  });
};

/**
 * Get priority distribution (pie chart data)
 */
export const usePriorityDistribution = (period = 30) => {
  return useQuery({
    queryKey: ["priorityDistribution", period],
    queryFn: () => getPriorityDistribution(period),
    staleTime: STALE_TIME,
    gcTime: 10 * 60 * 1000,
  });
};

/**
 * Get peak productive hours
 */
export const usePeakHours = (period = 30) => {
  return useQuery({
    queryKey: ["peakHours", period],
    queryFn: () => getPeakHours(period),
    staleTime: STALE_TIME,
    gcTime: 10 * 60 * 1000,
  });
};

/**
 * Get current streak
 */
export const useStreak = () => {
  return useQuery({
    queryKey: ["streak"],
    queryFn: getStreak,
    staleTime: STALE_TIME,
    gcTime: 10 * 60 * 1000,
  });
};

/**
 * Get daily reports (paginated)
 */
export const useDailyReports = (period = 30, page = 1) => {
  return useQuery({
    queryKey: ["dailyReports", period, page],
    queryFn: () => getDailyReports(period, page),
    staleTime: STALE_TIME,
    gcTime: 10 * 60 * 1000,
  });
};

/**
 * Combined hook to fetch all analytics data at once
 */
export const useAnalyticsData = (period = 30) => {
  const overview = useAnalyticsOverview(period);
  const trend = useCompletionTrend(period);
  const categories = useCategoryPerformance(period);
  const priority = usePriorityDistribution(period);
  const peakHours = usePeakHours(period);
  const streak = useStreak();
  const dailyReports = useDailyReports(period, 1);

  const isLoading =
    overview.isLoading ||
    trend.isLoading ||
    categories.isLoading ||
    priority.isLoading ||
    peakHours.isLoading ||
    streak.isLoading ||
    dailyReports.isLoading;

  const isFetching =
    overview.isFetching ||
    trend.isFetching ||
    categories.isFetching ||
    priority.isFetching ||
    peakHours.isFetching ||
    streak.isFetching ||
    dailyReports.isFetching;

  const isError =
    overview.isError ||
    trend.isError ||
    categories.isError ||
    priority.isError ||
    peakHours.isError ||
    streak.isError ||
    dailyReports.isError;

  return {
    overview: overview.data,
    trend: trend.data,
    categories: categories.data,
    priority: priority.data,
    peakHours: peakHours.data,
    streak: streak.data,
    dailyReports: dailyReports.data,
    isLoading,
    isFetching,
    isError,
    error:
      overview.error ||
      trend.error ||
      categories.error ||
      priority.error ||
      peakHours.error ||
      streak.error ||
      dailyReports.error,
  };
};
