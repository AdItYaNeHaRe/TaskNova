import { post, get, put } from "./api";

export const authService = {
  async login(email, password) {
    const response = await post("/api/auth/login/", { email, password });
    const { user, access, refresh } = response.data;

    localStorage.setItem("tasknova_access", access);
    localStorage.setItem("tasknova_refresh", refresh);
    localStorage.setItem("tasknova_user", JSON.stringify(user));

    return user;
  },

  async register({ first_name, last_name, email, password, confirm_password }) {
    const response = await post("/api/auth/register/", {
      first_name,
      last_name,
      email,
      password,
      confirm_password,
    });
    const { user, access, refresh } = response.data;

    localStorage.setItem("tasknova_access", access);
    localStorage.setItem("tasknova_refresh", refresh);
    localStorage.setItem("tasknova_user", JSON.stringify(user));

    return user;
  },

  async logout() {
    try {
      const refreshToken = localStorage.getItem("tasknova_refresh");
      if (refreshToken) {
        await post("/api/auth/logout/", { refresh: refreshToken });
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("tasknova_access");
      localStorage.removeItem("tasknova_refresh");
      localStorage.removeItem("tasknova_user");
    }
  },

  async getProfile() {
    const response = await get("/api/auth/profile/");
    // Backend returns { user: {...}, profile: {...} }
    // We only need the user object to set auth state
    return response.data.user;
  },

  async getFullProfile() {
    const response = await get("/api/auth/profile/");
    // Returns both user and profile for the Profile page
    return response.data;
  },

  async updateProfile(data) {
    const response = await put("/api/auth/profile/", data);
    const user = response.data.user;
    localStorage.setItem("tasknova_user", JSON.stringify(user));
    return user;
  },

  async changePassword(data) {
    const response = await post("/api/auth/change-password/", data);
    return response.data;
  },

  async refreshToken() {
    const refreshToken = localStorage.getItem("tasknova_refresh");
    if (!refreshToken) {
      throw new Error("No refresh token available");
    }
    const response = await post("/api/auth/token/refresh/", {
      refresh: refreshToken,
    });
    const { access } = response.data;
    localStorage.setItem("tasknova_access", access);
    return access;
  },

  getStoredUser() {
    const userString = localStorage.getItem("tasknova_user");
    if (userString) {
      try {
        return JSON.parse(userString);
      } catch (error) {
        console.error("Error parsing stored user:", error);
        return null;
      }
    }
    return null;
  },

  isAuthenticated() {
    return !!localStorage.getItem("tasknova_access");
  },
};

export default authService;
