import api from "./api";

/**
 * Analytics Service - API calls for analytics data
 */

export const getAnalyticsOverview = async (period = 30) => {
  const response = await api.get("/api/analytics/overview/", {
    params: { period },
  });
  return response.data;
};

export const getDashboardSummary = async () => {
  const response = await api.get("/api/analytics/dashboard/");
  return response.data;
};

export const getCompletionTrend = async (period = 30) => {
  const response = await api.get("/api/analytics/trend/", {
    params: { period },
  });
  return response.data;
};

export const getCategoryPerformance = async (period = 30) => {
  const response = await api.get("/api/analytics/categories/", {
    params: { period },
  });
  return response.data;
};

export const getCategoryBreakdown = async () => {
  const response = await api.get("/api/analytics/categories-legacy/");
  return response.data;
};

export const getPriorityDistribution = async (period = 30) => {
  const response = await api.get("/api/analytics/priority/", {
    params: { period },
  });
  return response.data;
};

export const getPeakHours = async (period = 30) => {
  const response = await api.get("/api/analytics/peak-hours/", {
    params: { period },
  });
  return response.data;
};

export const getStreak = async () => {
  const response = await api.get("/api/analytics/streak/");
  return response.data;
};

export const getDailyReport = async (date = null) => {
  const params = date ? { date } : {};
  const response = await api.get("/api/analytics/daily/", { params });
  return response.data;
};

export const getDailyReports = async (period = 30, page = 1) => {
  const response = await api.get("/api/analytics/daily-reports/", {
    params: { period, page },
  });
  return response.data;
};

export const getWeeklyReport = async (weekStart = null) => {
  const params = weekStart ? { week_start: weekStart } : {};
  const response = await api.get("/api/analytics/weekly/", { params });
  return response.data;
};

export const exportReport = async (period = 30, format = "csv") => {
  const response = await api.get("/api/analytics/export/", {
    params: { period, format },
    responseType: "blob",
  });
  return response;
};

export const downloadReportAsCSV = async (period = 30) => {
  try {
    const response = await exportReport(period, "csv");

    // Create blob and download
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `analytics_${new Date().toISOString().split("T")[0]}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
  } catch (error) {
    console.error("Error downloading report:", error);
    throw error;
  }
};

export const generateReports = async () => {
  const response = await api.post("/analytics/generate/");
  return response.data;
};

// Legacy export for backward compatibility
export const analyticsService = {
  getDashboardSummary,
  getCompletionTrend,
  getCategoryBreakdown,
  getPriorityDistribution,
  getDailyReport,
  getWeeklyReport,
  getStreak,
  generateReports,
};

export default analyticsService;
