import React, { useState } from "react";
import Layout from "../components/layout/Layout";
import ProfileHeader from "../components/profile/ProfileHeader";
import ProfileTabs from "../components/profile/ProfileTabs";
import EditProfileTab from "../components/profile/tabs/EditProfileTab";
import AvatarUploadTab from "../components/profile/tabs/AvatarUploadTab";
import NotificationPrefsTab from "../components/profile/tabs/NotificationPrefsTab";
import SessionsSecurityTab from "../components/profile/tabs/SessionsSecurityTab";

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState("edit-profile");

  // Mock user data - replace with actual data from context/API
  const user = {
    id: 1,
    first_name: "John",
    last_name: "Doe",
    email: "john@example.com",
    avatar: "https://i.pravatar.cc/150?img=1",
    profile_picture_url: "https://i.pravatar.cc/300?img=1",
    bio: "Passionate about productivity",
    timezone: "UTC",
    daily_goal: 5,
    work_start_time: "09:00",
    work_end_time: "17:00",
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "edit-profile":
        return <EditProfileTab user={user} />;
      case "avatar":
        return <AvatarUploadTab user={user} />;
      case "notifications":
        return <NotificationPrefsTab user={user} />;
      case "privacy":
        return <SessionsSecurityTab user={user} />;
      case "account":
        return <SessionsSecurityTab user={user} />;
      default:
        return <EditProfileTab user={user} />;
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <ProfileHeader user={user} />

        {/* Tabs Navigation */}
        <ProfileTabs activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Tab Content */}
        <div className="mt-8 px-6 pb-12">
          <div className="bg-white rounded-lg">{renderTabContent()}</div>
        </div>
      </div>
    </Layout>
  );
};

export default ProfilePage;
