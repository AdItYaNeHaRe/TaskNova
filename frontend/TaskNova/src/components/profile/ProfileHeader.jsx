import { Camera } from "lucide-react";
import { getInitials, getAvatarColor } from "../../utils/avatarUtils.js";

const ProfileHeader = ({ user, onAvatarClick }) => {
  const initials = getInitials(user.first_name, user.last_name, user.email);
  const avatarColor = getAvatarColor(user.email);

  return (
    <div className="relative h-40 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 opacity-10" />

      {/* Content container */}
      <div className="relative h-full flex items-end p-6">
        {/* Avatar */}
        <div className="relative -mb-10 mr-6">
          {user.avatar_url ? (
            <img
              src={user.avatar_url}
              alt={user.full_name}
              className="w-20 h-20 rounded-full border-4 border-white shadow-lg object-cover"
            />
          ) : (
            <div
              className="w-20 h-20 rounded-full border-4 border-white shadow-lg flex items-center justify-center text-2xl font-bold text-white"
              style={{ backgroundColor: avatarColor }}
            >
              {initials}
            </div>
          )}

          {/* Camera icon overlay */}
          <button
            onClick={onAvatarClick}
            className="absolute bottom-0 right-0 w-8 h-8 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center shadow-lg transition-all"
          >
            <Camera size={16} />
          </button>
        </div>

        {/* User info */}
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-white">{user.full_name}</h1>
          <p className="text-indigo-100">{user.email}</p>
          <p className="text-sm text-indigo-200 mt-1">
            Member since {user.member_since}
          </p>
        </div>

        {/* Badges */}
        <div className="flex gap-2 ml-auto">
          <div className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
            {user.completed_tasks} Completed
          </div>
          <div className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium">
            {user.completion_rate}% Rate
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileHeader;
