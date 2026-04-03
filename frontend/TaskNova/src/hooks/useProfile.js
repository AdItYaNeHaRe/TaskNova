import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as profileService from "../services/profileService.js";

const STALE_TIME = 10 * 60 * 1000; // 10 minutes

export const useProfile = () => {
  return useQuery({
    queryKey: ["profile"],
    queryFn: profileService.getProfile,
    staleTime: STALE_TIME,
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: profileService.updateProfile,
    onSuccess: (data) => {
      queryClient.setQueryData(["profile"], data);
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
};

export const useUploadAvatar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: profileService.uploadAvatar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
};

export const useRemoveAvatar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: profileService.removeAvatar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
};

export const useNotificationPrefs = () => {
  return useQuery({
    queryKey: ["notification-prefs"],
    queryFn: profileService.getNotificationPrefs,
    staleTime: STALE_TIME,
  });
};

export const useUpdateNotificationPrefs = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: profileService.updateNotificationPrefs,
    onSuccess: (data) => {
      queryClient.setQueryData(["notification-prefs"], data);
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
};

export const usePrivacySettings = () => {
  return useQuery({
    queryKey: ["privacy-settings"],
    queryFn: profileService.getPrivacySettings,
    staleTime: STALE_TIME,
  });
};

export const useUpdatePrivacySettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: profileService.updatePrivacySettings,
    onSuccess: (data) => {
      queryClient.setQueryData(["privacy-settings"], data);
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
};

export const useChangePassword = () => {
  return useMutation({
    mutationFn: ({ currentPassword, newPassword, confirmPassword }) =>
      profileService.changePassword(
        currentPassword,
        newPassword,
        confirmPassword,
      ),
  });
};

export const useDeleteAccount = () => {
  return useMutation({
    mutationFn: profileService.deleteAccount,
  });
};

export const useExportData = () => {
  return useMutation({
    mutationFn: profileService.exportData,
  });
};
