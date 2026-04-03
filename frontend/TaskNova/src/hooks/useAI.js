import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import aiService from "../services/aiService";
import taskService from "../services/taskService";

/**
 * Fetch insights list (non-dismissed)
 */
export const useInsightsList = () => {
  return useQuery({
    queryKey: ["insights"],
    queryFn: async () => {
      const insights = await aiService.getInsights();
      return insights.filter((insight) => !insight.is_dismissed);
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Fetch recommendations
 */
export const useRecommendations = () => {
  return useQuery({
    queryKey: ["recommendations"],
    queryFn: () => aiService.getRecommendations(),
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Fetch deadline risk
 */
export const useDeadlineRisk = () => {
  return useQuery({
    queryKey: ["deadline-risk"],
    queryFn: () => aiService.getDeadlineRisk(),
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Fetch workload
 */
export const useWorkload = () => {
  return useQuery({
    queryKey: ["workload"],
    queryFn: () => aiService.getWorkload(),
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Run full AI analysis
 */
export const useRunAnalysis = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => aiService.runAnalysis(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["insights"] });
      queryClient.invalidateQueries({ queryKey: ["recommendations"] });
      queryClient.invalidateQueries({ queryKey: ["deadline-risk"] });
      queryClient.invalidateQueries({ queryKey: ["workload"] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
};

/**
 * Dismiss insight with optimistic update
 */
export const useDismissInsight = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (insightId) => aiService.dismissInsight(insightId),
    onMutate: async (insightId) => {
      // Cancel outgoing queries
      await queryClient.cancelQueries({ queryKey: ["insights"] });

      // Snapshot previous state
      const previousInsights = queryClient.getQueryData(["insights"]);

      // Update cache optimistically
      queryClient.setQueryData(["insights"], (old) => {
        if (!old) return old;
        return old.filter((insight) => insight.id !== insightId);
      });

      return { previousInsights };
    },
    onError: (error, insightId, context) => {
      // Revert on error
      if (context?.previousInsights) {
        queryClient.setQueryData(["insights"], context.previousInsights);
      }
    },
  });
};

/**
 * Mark insight as read with optimistic update
 */
export const useMarkInsightRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (insightId) => aiService.markInsightRead(insightId),
    onMutate: async (insightId) => {
      // Cancel outgoing queries
      await queryClient.cancelQueries({ queryKey: ["insights"] });

      // Snapshot previous state
      const previousInsights = queryClient.getQueryData(["insights"]);

      // Update cache optimistically
      queryClient.setQueryData(["insights"], (old) => {
        if (!old) return old;
        return old.map((insight) =>
          insight.id === insightId ? { ...insight, is_read: true } : insight,
        );
      });

      return { previousInsights };
    },
    onError: (error, insightId, context) => {
      // Revert on error
      if (context?.previousInsights) {
        queryClient.setQueryData(["insights"], context.previousInsights);
      }
    },
  });
};

export default {
  useInsightsList,
  useRecommendations,
  useDeadlineRisk,
  useWorkload,
  useRunAnalysis,
  useDismissInsight,
  useMarkInsightRead,
};
