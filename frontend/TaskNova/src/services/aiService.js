import { get, post, patch } from "./api";

export const aiService = {
  async runAnalysis() {
    const response = await post("/api/ai/analyze/");
    return response.data;
  },

  async getInsights(params = {}) {
    const response = await get("/api/ai/insights/", { params });
    return response.data;
  },

  async dismissInsight(id) {
    const response = await patch(`/api/ai/insights/${id}/dismiss/`);
    return response.data;
  },

  async markInsightRead(id) {
    const response = await patch(`/api/ai/insights/${id}/read/`);
    return response.data;
  },

  async getRecommendations() {
    const response = await get("/api/ai/recommendations/");
    return response.data;
  },

  async getDeadlineRisk() {
    const response = await get("/api/ai/deadline-risk/");
    return response.data;
  },

  async getWorkload() {
    const response = await get("/api/ai/workload/");
    return response.data;
  },
};

export default aiService;
