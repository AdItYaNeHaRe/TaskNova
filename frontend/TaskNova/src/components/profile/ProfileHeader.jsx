import { Camera } from "lucide-react";
import { getInitials, getAvatarColor } from "../../utils/avatarUtils.js";

const ProfileHeader = ({ user, onAvatarClick }) => {
  const initials = getInitials(user.first_name, user.last_name, user.email);
  const avatarColor = getAvatarColor(user.email);

  // Build full URL for avatar if it's a relative path
  const getAvatarUrl = () => {
    if (!user.avatar_url) return null;
    if (user.avatar_url.startsWith("http")) return user.avatar_url;
    // Convert relative path to full URL
    const apiBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
    return `${apiBaseUrl}${user.avatar_url}`;
  };

  const avatarUrl = getAvatarUrl();

  return (
    <div className="relative bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-xl overflow-hidden shadow-lg">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-20 bg-pattern" />

      {/* Content container */}
      <div className="relative px-8 py-10 sm:px-10 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-end gap-6">
          {/* Avatar */}
          <div className="relative group">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={user.full_name}
                className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-5 border-white shadow-xl object-cover hover:shadow-2xl transition-shadow"
                onError={(e) => {
                  console.error("Avatar image failed to load:", avatarUrl);
                  e.target.style.display = "none";
                }}
              />
            ) : (
              <div
                className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-5 border-white shadow-xl flex items-center justify-center text-4xl font-bold text-white"
                style={{ backgroundColor: avatarColor }}
              >
                {initials}
              </div>
            )}

            {/* Camera icon overlay */}
            <button
              onClick={onAvatarClick}
              className="absolute bottom-2 right-2 w-10 h-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110 group-hover:shadow-xl"
              title="Change avatar"
            >
              <Camera size={20} />
            </button>
          </div>

          {/* User info */}
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
              {user.full_name}
            </h1>
            <p className="text-indigo-100 text-base sm:text-lg mb-2 break-all">
              {user.email}
            </p>
            <p className="text-sm sm:text-base text-indigo-200">
              Member since {user.member_since}
            </p>
          </div>

          {/* Badges */}
          <div className="flex gap-3 sm:gap-4 flex-wrap">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm text-black px-4 py-2 rounded-full font-semibold text-sm sm:text-base border border-white border-opacity-30">
              <span className="text-green-300">✓</span> {user.completed_tasks}{" "}
              Completed
            </div>
            <div className="bg-white bg-opacity-20 backdrop-blur-sm text-black px-4 py-2 rounded-full font-semibold text-sm sm:text-base border border-white border-opacity-30">
              <span className="text-blue-300">⚡</span> {user.completion_rate}%
              Rate
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileHeader;
