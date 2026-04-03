import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor: attach access token
axiosInstance.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem("tasknova_access");
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor: handle 401 and refresh token
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem("tasknova_refresh");
        if (!refreshToken) {
          throw new Error("No refresh token available");
        }

        const response = await axios.post(
          `${API_URL}/api/auth/token/refresh/`,
          {
            refresh: refreshToken,
          },
        );

        const { access } = response.data;
        localStorage.setItem("tasknova_access", access);

        // Update authorization header and retry
        originalRequest.headers.Authorization = `Bearer ${access}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // Token refresh failed, clear localStorage and redirect
        localStorage.removeItem("tasknova_access");
        localStorage.removeItem("tasknova_refresh");
        localStorage.removeItem("tasknova_user");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

// Named export functions
export const get = (url, config) => axiosInstance.get(url, config);
export const post = (url, data, config) =>
  axiosInstance.post(url, data, config);
export const put = (url, data, config) => axiosInstance.put(url, data, config);
export const patch = (url, data, config) =>
  axiosInstance.patch(url, data, config);
export const del = (url, config) => axiosInstance.delete(url, config);

export default axiosInstance;
