import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as taskService from "../services/taskService";
import toast from "react-hot-toast";

// Helper — normalizes paginated {results:[]} or plain array responses
const extractArray = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
};

export const useTaskList = (
  filters = {},
  search = "",
  ordering = "-created_at",
  page = 1,
) => {
  return useQuery({
    queryKey: ["tasks", filters, search, ordering, page],
    queryFn: () =>
      taskService.getTasks({
        ...filters,
        search,
        ordering,
        page,
      }),
    staleTime: 2 * 60 * 1000,
  });
};

export const useTask = (id) => {
  return useQuery({
    queryKey: ["tasks", id],
    queryFn: () => taskService.getTask(id),
    enabled: !!id,
    staleTime: 2 * 60 * 1000,
  });
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => taskService.createTask(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task created successfully!");
    },
    onError: (error) => {
      const message = error?.response?.data?.detail || "Failed to create task";
      toast.error(message);
    },
  });
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => taskService.updateTask(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      if (data?.id) {
        queryClient.invalidateQueries({ queryKey: ["tasks", data.id] });
      }
      toast.success("Task updated successfully!");
    },
    onError: (error) => {
      const message = error?.response?.data?.detail || "Failed to update task";
      toast.error(message);
    },
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => taskService.deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task deleted");
    },
    onError: () => {
      toast.error("Failed to delete task");
    },
  });
};

export const useCompleteTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => taskService.completeTask(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });
      await queryClient.cancelQueries({ queryKey: ["tasks", id] });
      const previousData = queryClient.getQueryData(["tasks", id]);
      queryClient.setQueryData(["tasks", id], (old) =>
        old ? { ...old, status: "completed" } : old,
      );
      return { previousData, id };
    },
    onError: (error, id, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(["tasks", context.id], context.previousData);
      }
      toast.error("Failed to complete task");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task completed!");
    },
  });
};

export const useCategories = () => {
  const query = useQuery({
    queryKey: ["categories"],
    queryFn: () => taskService.getCategories(),
    staleTime: 10 * 60 * 1000,
  });

  // Normalize: backend may return paginated {count, results:[]} or plain array
  const categories = extractArray(query.data);

  return {
    ...query,
    data: categories,
  };
};

export const useCreateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => taskService.createCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Category created");
    },
    onError: () => {
      toast.error("Failed to create category");
    },
  });
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => taskService.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Category deleted");
    },
    onError: () => {
      toast.error("Failed to delete category");
    },
  });
};
