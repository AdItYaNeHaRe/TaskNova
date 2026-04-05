import { User, Camera, Bell, Shield, Settings } from "lucide-react";

const tabs = [
  { id: "edit-profile", label: "Edit Profile", icon: User },
  { id: "avatar", label: "Avatar", icon: Camera },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "privacy", label: "Privacy", icon: Shield },
  { id: "account", label: "Account", icon: Settings },
];

const ProfileTabs = ({ activeTab, onTabChange }) => {
  return (
    <div className="border-b border-gray-200 bg-white rounded-t-xl">
      <div className="flex gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            className={`flex items-center gap-2 px-4 sm:px-5 py-4 border-b-2 font-medium transition-all whitespace-nowrap text-sm sm:text-base ${
              activeTab === id
                ? "border-indigo-600 text-indigo-600 bg-indigo-50"
                : "border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <Icon size={20} />
            <span className="hidden sm:inline">{label}</span>
            <span className="sm:hidden text-xs">{label.split(" ")[0]}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProfileTabs;
