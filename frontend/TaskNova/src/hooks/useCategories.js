import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as categoryService from "../services/categoryService";

const STALE_TIME = 5 * 60 * 1000; // 5 minutes

export const useCategories = () => {
  return useQuery({
    queryKey: ["categories"],
    queryFn: categoryService.getCategories,
    staleTime: STALE_TIME,
    gcTime: 10 * 60 * 1000, // 10 minutes
    placeholderData: [],
  });
};

export const useCategoryStats = (categoryId) => {
  return useQuery({
    queryKey: ["category-stats", categoryId],
    queryFn: () => categoryService.getCategoryStats(categoryId),
    staleTime: STALE_TIME,
    enabled: !!categoryId,
  });
};

export const useCategoriesSummary = () => {
  return useQuery({
    queryKey: ["categories-summary"],
    queryFn: categoryService.getCategoriesSummary,
    staleTime: STALE_TIME,
  });
};

export const useCreateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: categoryService.createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories-summary"] });
    },
  });
};

export const useUpdateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => categoryService.updateCategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories-summary"] });
    },
  });
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, taskAction = "keep" }) =>
      categoryService.deleteCategory(id, taskAction),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories-summary"] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
};
