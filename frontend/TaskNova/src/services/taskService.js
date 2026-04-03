import { get, post, put, del } from "./api";

export const getTasks = async (params = {}) => {
  const response = await get("/api/tasks/", { params });
  return response.data;
};

export const getTask = async (id) => {
  const response = await get(`/api/tasks/${id}/`);
  return response.data;
};

export const createTask = async (data) => {
  const response = await post("/api/tasks/", data);
  return response.data;
};

export const updateTask = async (id, data) => {
  const response = await put(`/api/tasks/${id}/`, data);
  return response.data;
};

export const deleteTask = async (id) => {
  await del(`/api/tasks/${id}/`);
};

export const completeTask = async (id) => {
  const response = await post(`/api/tasks/${id}/complete/`);
  return response.data;
};

export const getTaskStats = async () => {
  const response = await get("/api/tasks/stats/");
  return response.data;
};

export const getUpcomingTasks = async () => {
  const response = await get("/api/tasks/upcoming/");
  return response.data;
};

export const getOverdueTasks = async () => {
  const response = await get("/api/tasks/overdue/");
  return response.data;
};

export const getCategories = async (params = {}) => {
  const response = await get("/api/tasks/categories/", { params });
  return response.data;
};

export const createCategory = async (data) => {
  const response = await post("/api/tasks/categories/", data);
  return response.data;
};

export const updateCategory = async (id, data) => {
  const response = await put(`/api/tasks/categories/${id}/`, data);
  return response.data;
};

export const deleteCategory = async (id) => {
  await del(`/api/tasks/categories/${id}/`);
};

export const getTaskComments = async (taskId) => {
  const response = await get(`/api/tasks/${taskId}/comments/`);
  return response.data;
};

export const addTaskComment = async (taskId, data) => {
  const response = await post(`/api/tasks/${taskId}/comments/`, data);
  return response.data;
};

export const deleteTaskComment = async (taskId, commentId) => {
  await del(`/api/tasks/${taskId}/comments/${commentId}/`);
};

// Default export so both import styles work:
// import taskService from "./taskService"       ← default import
// import { getTasks } from "./taskService"      ← named import
const taskService = {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  completeTask,
  getTaskStats,
  getUpcomingTasks,
  getOverdueTasks,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getTaskComments,
  addTaskComment,
  deleteTaskComment,
};

export default taskService;
