/**
 * Date range helper utilities for export filters
 */

export const getDateRange = (preset) => {
  const today = new Date();
  const from = new Date();

  switch (preset) {
    case "7":
      from.setDate(today.getDate() - 7);
      break;
    case "30":
      from.setDate(today.getDate() - 30);
      break;
    case "90":
      from.setDate(today.getDate() - 90);
      break;
    case "all":
      return { dateFrom: null, dateTo: null };
    default:
      return { dateFrom: null, dateTo: null };
  }

  return {
    dateFrom: from.toISOString().split("T")[0],
    dateTo: today.toISOString().split("T")[0],
  };
};

export const formatDateForDisplay = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default {
  getDateRange,
  formatDateForDisplay,
};
