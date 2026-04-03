import { useQuery } from "@tanstack/react-query";
import { aiService } from "../services/aiService";

export const useInsights = () => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["insights"],
    queryFn: () => aiService.getInsights(),
    staleTime: 2 * 60 * 1000,
  });

  // Backend returns paginated { count, next, previous, results: [...] }
  // or it may return a plain array — handle both shapes safely
  const insights = Array.isArray(data)
    ? data
    : Array.isArray(data?.results)
      ? data.results
      : [];

  const unreadCount = insights.filter((insight) => !insight.is_read).length;

  return { insights, unreadCount, isLoading, refetch };
};

export default useInsights;
