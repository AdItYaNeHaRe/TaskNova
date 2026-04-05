import React, { useState, useMemo } from "react";
import ProfileHeader from "../components/profile/ProfileHeader";
import ProfileTabs from "../components/profile/ProfileTabs";
import EditProfileTab from "../components/profile/tabs/EditProfileTab";
import AvatarUploadTab from "../components/profile/tabs/AvatarUploadTab";
import NotificationPrefsTab from "../components/profile/tabs/NotificationPrefsTab";
import SessionsSecurityTab from "../components/profile/tabs/SessionsSecurityTab";
import { useProfile } from "../hooks/useProfile";
import Spinner from "../components/ui/Spinner";

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState("edit-profile");
  const { data: profileData, isLoading, error } = useProfile();

  // Merge user and profile data into a single object for consumption by components
  const mergedUser = useMemo(() => {
    if (!profileData) return null;

    // Handle both flat and nested response structures
    const userData = profileData.user || profileData;
    const profileInfo = profileData.profile || {};

    return {
      // User fields
      id: userData.id,
      email: userData.email,
      first_name: userData.first_name || "",
      last_name: userData.last_name || "",
      full_name:
        userData.full_name ||
        `${userData.first_name || ""} ${userData.last_name || ""}`.trim(),
      bio: userData.bio || "",
      avatar: userData.avatar,
      avatar_url: userData.avatar_url,

      // Profile fields
      timezone: profileInfo.timezone || userData.timezone || "UTC",
      daily_goal: profileInfo.daily_task_goal || userData.daily_goal || 5,
      work_start_time:
        profileInfo.work_start_time || userData.work_start_time || "",
      work_end_time: profileInfo.work_end_time || userData.work_end_time || "",

      // Computed fields for header
      member_since: userData.date_joined
        ? new Date(userData.date_joined).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
          })
        : new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
          }),
      completed_tasks: userData.completed_tasks || 0,
      completion_rate: userData.completion_rate || 0,
    };
  }, [profileData]);

  const renderTabContent = () => {
    if (!mergedUser) return null;

    switch (activeTab) {
      case "edit-profile":
        return <EditProfileTab user={mergedUser} />;
      case "avatar":
        return <AvatarUploadTab user={mergedUser} />;
      case "notifications":
        return <NotificationPrefsTab user={mergedUser} />;
      case "privacy":
        return <SessionsSecurityTab user={mergedUser} />;
      case "account":
        return <SessionsSecurityTab user={mergedUser} />;
      default:
        return <EditProfileTab user={mergedUser} />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-red-900 mb-2">
            Error Loading Profile
          </h2>
          <p className="text-red-700">
            {error.response?.data?.detail ||
              error.message ||
              "Failed to load profile data"}
          </p>
        </div>
      </div>
    );
  }

  if (!mergedUser) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-yellow-900 mb-2">
            Profile Data Unavailable
          </h2>
          <p className="text-yellow-700">
            Unable to load your profile. Please try refreshing the page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <ProfileHeader user={mergedUser} />

      {/* Tabs Navigation */}
      <div className="mt-8">
        <ProfileTabs activeTab={activeTab} onTabChange={setActiveTab} />
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
          <div className="p-6 sm:p-8">{renderTabContent()}</div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
