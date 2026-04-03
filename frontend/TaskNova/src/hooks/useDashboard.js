import { useQuery } from "@tanstack/react-query";
import analyticsService from "../services/analyticsService";
import aiService from "../services/aiService";
import { getUpcomingTasks, getOverdueTasks } from "../services/taskService";

const useDashboard = (refetchInterval = null) => {
  const summaryQuery = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: () => analyticsService.getDashboardSummary(),
    staleTime: 5 * 60 * 1000,
    refetchInterval,
  });

  const trendQuery = useQuery({
    queryKey: ["completion-trend", 30],
    queryFn: () => analyticsService.getCompletionTrend(30),
    staleTime: 5 * 60 * 1000,
    refetchInterval,
  });

  const categoryQuery = useQuery({
    queryKey: ["category-breakdown"],
    queryFn: () => analyticsService.getCategoryBreakdown(),
    staleTime: 5 * 60 * 1000,
    refetchInterval,
  });

  const priorityQuery = useQuery({
    queryKey: ["priority-distribution"],
    queryFn: () => analyticsService.getPriorityDistribution(),
    staleTime: 5 * 60 * 1000,
    refetchInterval,
  });

  const recommendationsQuery = useQuery({
    queryKey: ["ai-recommendations"],
    queryFn: () => aiService.getRecommendations(),
    staleTime: 2 * 60 * 1000,
    refetchInterval,
  });

  const upcomingQuery = useQuery({
    queryKey: ["upcoming-tasks"],
    queryFn: () => getUpcomingTasks(), // ← fixed: was taskService.getUpcomingTasks()
    staleTime: 5 * 60 * 1000,
    refetchInterval,
  });

  const overdueQuery = useQuery({
    queryKey: ["overdue-tasks"],
    queryFn: () => getOverdueTasks(), // ← fixed: was taskService.getOverdueTasks()
    staleTime: 5 * 60 * 1000,
    refetchInterval,
  });

  const workloadQuery = useQuery({
    queryKey: ["workload"],
    queryFn: () => aiService.getWorkload(),
    staleTime: 5 * 60 * 1000,
    refetchInterval,
  });

  const isLoading =
    summaryQuery.isLoading ||
    trendQuery.isLoading ||
    categoryQuery.isLoading ||
    priorityQuery.isLoading;

  const refetchAll = async () => {
    await Promise.all([
      summaryQuery.refetch(),
      trendQuery.refetch(),
      categoryQuery.refetch(),
      priorityQuery.refetch(),
      recommendationsQuery.refetch(),
      upcomingQuery.refetch(),
      overdueQuery.refetch(),
      workloadQuery.refetch(),
    ]);
  };

  return {
    summary: summaryQuery.data,
    trend: trendQuery.data,
    categoryBreakdown: categoryQuery.data,
    priorityDistribution: priorityQuery.data,
    recommendations: recommendationsQuery.data,
    upcomingTasks: upcomingQuery.data,
    overdueTasks: overdueQuery.data,
    workload: workloadQuery.data,
    isLoading,
    refetchAll,
    isFetching:
      summaryQuery.isFetching ||
      trendQuery.isFetching ||
      categoryQuery.isFetching ||
      priorityQuery.isFetching ||
      recommendationsQuery.isFetching ||
      upcomingQuery.isFetching ||
      overdueQuery.isFetching ||
      workloadQuery.isFetching,
  };
};

export default useDashboard;
