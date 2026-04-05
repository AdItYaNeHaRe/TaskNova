import api from "./api";

const buildParams = (options) => {
  const params = new URLSearchParams();
  Object.entries(options).forEach(([key, val]) => {
    if (val !== null && val !== undefined && val !== "") {
      if (Array.isArray(val)) {
        val.forEach((v) => params.append(key, v));
      } else {
        params.append(key, val);
      }
    }
  });
  return params.toString();
};

export const exportService = {
  /**
   * Export tasks as CSV or PDF
   */
  exportTasks: async (options) => {
    const params = buildParams(options);
    const response = await api.get(`/tasks/export/?${params}`, {
      responseType: "blob",
    });
    return response.data;
  },

  /**
   * Export a single task as CSV or PDF
   */
  exportSingleTask: async (taskId, format = "pdf") => {
    const response = await api.get(
      `/tasks/${taskId}/export/?format=${format}`,
      { responseType: "blob" },
    );
    return response.data;
  },

  /**
   * Export analytics report as CSV or PDF
   */
  exportAnalytics: async (options) => {
    const params = buildParams(options);
    const response = await api.get(`/analytics/export/?${params}`, {
      responseType: "blob",
    });
    return response.data;
  },
};

export default exportService;
