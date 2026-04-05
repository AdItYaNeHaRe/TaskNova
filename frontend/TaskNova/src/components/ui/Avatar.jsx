const Avatar = ({ user, size = "md" }) => {
  const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-14 h-14 text-lg",
  };

  const getInitials = () => {
    if (!user) return "?";
    const first = user.first_name?.[0] || "";
    const last = user.last_name?.[0] || "";
    return (first + last).toUpperCase() || user.email?.[0].toUpperCase() || "?";
  };

  // Build full URL for avatar if it's a relative path
  const getAvatarUrl = () => {
    if (!user?.avatar_url) return null;
    if (user.avatar_url.startsWith("http")) return user.avatar_url;
    // Convert relative path to full URL
    const apiBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
    return `${apiBaseUrl}${user.avatar_url}`;
  };

  const avatarUrl = getAvatarUrl();

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={`${user.first_name} ${user.last_name}`}
        className={`${sizeClasses[size]} rounded-full object-cover border border-gray-200`}
        onError={(e) => {
          console.error("Avatar failed to load:", avatarUrl);
        }}
      />
    );
  }

  return (
    <div
      className={`${sizeClasses[size]} rounded-full bg-indigo-600 text-white font-semibold flex items-center justify-center`}
    >
      {getInitials()}
    </div>
  );
};

export default Avatar;
