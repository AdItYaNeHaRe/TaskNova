import api from "./api.js";

/**
 * Profile Service - API calls for profile management
 */

export const getProfile = async () => {
  const response = await api.get("/api/auth/profile/");
  return response.data;
};

export const updateProfile = async (data) => {
  const response = await api.patch("/api/auth/profile/", data);
  return response.data;
};

export const uploadAvatar = async (file) => {
  const formData = new FormData();
  formData.append("avatar", file);
  const response = await api.post("/api/auth/profile/avatar/", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const removeAvatar = async () => {
  const response = await api.delete("/api/auth/profile/avatar/");
  return response.data;
};

export const getNotificationPrefs = async () => {
  const response = await api.get("/api/auth/profile/notifications/");
  return response.data;
};

export const updateNotificationPrefs = async (data) => {
  const response = await api.patch("/api/auth/profile/notifications/", data);
  return response.data;
};

export const getPrivacySettings = async () => {
  const response = await api.get("/api/auth/profile/privacy/");
  return response.data;
};

export const updatePrivacySettings = async (data) => {
  const response = await api.patch("/api/auth/profile/privacy/", data);
  return response.data;
};

export const changePassword = async (
  currentPassword,
  newPassword,
  confirmPassword,
) => {
  const response = await api.post("/api/auth/change-password/", {
    current_password: currentPassword,
    new_password: newPassword,
    confirm_password: confirmPassword,
  });
  return response.data;
};

export const deleteAccount = async (confirmation) => {
  const response = await api.delete("/api/auth/delete-account/", {
    data: { confirmation },
  });
  return response.data;
};

export const exportData = async () => {
  const response = await api.get("/api/auth/export-data/", {
    responseType: "blob",
  });
  return response;
};
