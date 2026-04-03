/**
 * Format date to readable string (e.g., "Jan 15, 2025")
 */
export const formatDate = (date) => {
  if (!date) return "";
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

/**
 * Format date to relative time (e.g., "2 days ago", "in 3 hours")
 */
export const formatRelativeDate = (date) => {
  if (!date) return "";

  const now = new Date();
  const d = new Date(date);
  const seconds = Math.floor((now - d) / 1000);

  if (seconds < 0) {
    // Future date
    const absSeconds = Math.abs(seconds);
    if (absSeconds < 60) return "in a moment";
    if (absSeconds < 3600)
      return `in ${Math.floor(absSeconds / 60)} minute${Math.floor(absSeconds / 60) !== 1 ? "s" : ""}`;
    if (absSeconds < 86400)
      return `in ${Math.floor(absSeconds / 3600)} hour${Math.floor(absSeconds / 3600) !== 1 ? "s" : ""}`;
    if (absSeconds < 604800)
      return `in ${Math.floor(absSeconds / 86400)} day${Math.floor(absSeconds / 86400) !== 1 ? "s" : ""}`;
    return formatDate(date);
  }

  // Past date
  if (seconds < 60) return "just now";
  if (seconds < 3600)
    return `${Math.floor(seconds / 60)} minute${Math.floor(seconds / 60) !== 1 ? "s" : ""} ago`;
  if (seconds < 86400)
    return `${Math.floor(seconds / 3600)} hour${Math.floor(seconds / 3600) !== 1 ? "s" : ""} ago`;
  if (seconds < 604800)
    return `${Math.floor(seconds / 86400)} day${Math.floor(seconds / 86400) !== 1 ? "s" : ""} ago`;

  return formatDate(date);
};

/**
 * Get Tailwind color classes for priority
 */
export const getPriorityColor = (priority) => {
  const colors = {
    low: "bg-blue-100 text-blue-800 border-blue-300",
    medium: "bg-yellow-100 text-yellow-800 border-yellow-300",
    high: "bg-orange-100 text-orange-800 border-orange-300",
    urgent: "bg-red-100 text-red-800 border-red-300",
  };
  return colors[priority] || colors.medium;
};

/**
 * Get Tailwind color classes for status
 */
export const getStatusColor = (status) => {
  const colors = {
    todo: "bg-gray-100 text-gray-800 border-gray-300",
    in_progress: "bg-blue-100 text-blue-800 border-blue-300",
    completed: "bg-green-100 text-green-800 border-green-300",
    cancelled: "bg-red-100 text-red-800 border-red-300",
  };
  return colors[status] || colors.todo;
};

/**
 * Get display label for priority
 */
export const getPriorityLabel = (priority) => {
  const labels = {
    low: "Low",
    medium: "Medium",
    high: "High",
    urgent: "Urgent",
  };
  return labels[priority] || "Medium";
};

/**
 * Get display label for status
 */
export const getStatusLabel = (status) => {
  const labels = {
    todo: "To Do",
    in_progress: "In Progress",
    completed: "Completed",
    cancelled: "Cancelled",
  };
  return labels[status] || "To Do";
};

/**
 * Truncate text with ellipsis
 */
export const truncateText = (text, length = 50) => {
  if (!text) return "";
  if (text.length <= length) return text;
  return text.substring(0, length) + "...";
};

/**
 * Calculate days until due date (negative if overdue)
 */
export const calculateDaysUntilDue = (dueDate) => {
  if (!dueDate) return null;

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);

  const diffTime = due - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
};

/**
 * Get status badge color for priority
 */
export const getPriorityBg = (priority) => {
  switch (priority) {
    case "urgent":
      return "bg-red-500";
    case "high":
      return "bg-orange-500";
    case "medium":
      return "bg-yellow-500";
    case "low":
      return "bg-blue-500";
    default:
      return "bg-gray-500";
  }
};

/**
 * Format time duration (minutes to human readable)
 */
export const formatDuration = (minutes) => {
  if (!minutes) return "0 min";
  if (minutes < 60) return `${minutes} min`;

  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
};
