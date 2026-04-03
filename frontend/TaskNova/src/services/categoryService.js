import api from "./api";

/**
 * Category Service - API calls for category management
 */

export const getCategories = async () => {
  const response = await api.get("/api/tasks/categories/");
  // Handle both array and paginated responses
  return Array.isArray(response.data)
    ? response.data
    : response.data.results || [];
};

export const getCategoryStats = async (id) => {
  const response = await api.get(`/api/tasks/categories/${id}/stats/`);
  return response.data;
};

export const getCategoriesSummary = async () => {
  const response = await api.get("/api/tasks/categories/summary/");
  return response.data;
};

export const createCategory = async (data) => {
  const response = await api.post("/api/tasks/categories/", data);
  return response.data;
};

export const updateCategory = async (id, data) => {
  const response = await api.patch(`/api/tasks/categories/${id}/`, data);
  return response.data;
};

export const deleteCategory = async (id, taskAction = "keep") => {
  const response = await api.delete(`/api/tasks/categories/${id}/`, {
    data: { task_action: taskAction },
  });
  return response.data;
};
