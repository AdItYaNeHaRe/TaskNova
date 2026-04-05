import { useState, useEffect } from "react";
import { X } from "lucide-react";
import Button from "../ui/Button";
import { getDateRange } from "../../utils/dateRange";

const ExportModal = ({
  isOpen,
  onClose,
  type = "tasks", // 'tasks', 'analytics', 'single-task'
  taskId = null,
  currentFilters = {},
  onExport,
  isExporting = false,
}) => {
  const [format, setFormat] = useState("csv");
  const [period, setPeriod] = useState("30");
  const [customDateFrom, setCustomDateFrom] = useState("");
  const [customDateTo, setCustomDateTo] = useState("");
  const [selectedFields, setSelectedFields] = useState([
    "title",
    "status",
    "priority",
    "due_date",
    "category",
    "tags",
    "created_at",
  ]);
  const [filters, setFilters] = useState({
    taskStatus: currentFilters.status || "",
    priority: currentFilters.priority || "",
    category: currentFilters.category || "",
  });

  const taskFields = [
    { id: "title", label: "Title" },
    { id: "status", label: "Status" },
    { id: "priority", label: "Priority" },
    { id: "due_date", label: "Due Date" },
    { id: "category", label: "Category" },
    { id: "tags", label: "Tags" },
    { id: "created_at", label: "Created Date" },
    { id: "description", label: "Description" },
    { id: "estimated_time", label: "Estimated Time" },
    { id: "actual_time", label: "Actual Time" },
    { id: "comments_count", label: "Comments" },
    { id: "ai_score", label: "AI Score" },
  ];

  const toggleField = (fieldId) => {
    setSelectedFields((prev) =>
      prev.includes(fieldId)
        ? prev.filter((f) => f !== fieldId)
        : [...prev, fieldId],
    );
  };

  const handleExport = () => {
    let options = {
      format,
      fields: selectedFields,
    };

    if (type === "tasks") {
      if (period === "custom") {
        options.dateFrom = customDateFrom;
        options.dateTo = customDateTo;
      } else if (period !== "all") {
        options.period = period;
      }
      options.taskStatus = filters.taskStatus;
      options.priority = filters.priority;
      options.category = filters.category;
      onExport(options);
    } else if (type === "analytics") {
      if (period === "custom") {
        options.dateFrom = customDateFrom;
        options.dateTo = customDateTo;
      } else if (period !== "all") {
        options.period = period;
      }
      onExport(options);
    } else if (type === "single-task") {
      onExport(taskId, format);
      onClose();
      return;
    }

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-gray-900">
            📥 Export{" "}
            {type === "tasks"
              ? "Tasks"
              : type === "analytics"
                ? "Report"
                : "Task"}
          </h2>
          <button
            onClick={onClose}
            disabled={isExporting}
            className="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Format Selection */}
          <div>
            <label className="text-sm font-semibold text-gray-900 mb-3 block">
              Format
            </label>
            <div className="flex gap-2">
              {["csv", "pdf"].map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => setFormat(fmt)}
                  className={`flex-1 px-4 py-2 rounded-full border-2 font-medium transition-all ${
                    format === fmt
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white text-gray-700 border-gray-300 hover:border-gray-400"
                  }`}
                >
                  {fmt.toUpperCase()}
                  <span className="text-xs block text-opacity-90">
                    {fmt === "csv" ? "Spreadsheet" : "Formatted"}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div>
            <label className="text-sm font-semibold text-gray-900 mb-3 block">
              Date Range
            </label>
            <div className="space-y-2">
              {["7", "30", "90", "all", "custom"].map((preset) => (
                <label key={preset} className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="period"
                    value={preset}
                    checked={period === preset}
                    onChange={(e) => setPeriod(e.target.value)}
                    className="w-4 h-4 text-indigo-600"
                  />
                  <span className="text-gray-700">
                    {preset === "7"
                      ? "Last 7 days"
                      : preset === "30"
                        ? "Last 30 days"
                        : preset === "90"
                          ? "Last 90 days"
                          : preset === "all"
                            ? "All time"
                            : "Custom date range"}
                  </span>
                </label>
              ))}
            </div>

            {/* Custom Date Inputs */}
            {period === "custom" && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={customDateFrom}
                  onChange={(e) => setCustomDateFrom(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="From"
                />
                <input
                  type="date"
                  value={customDateTo}
                  onChange={(e) => setCustomDateTo(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="To"
                />
              </div>
            )}
          </div>

          {/* Include Fields - Only for CSV */}
          {format === "csv" && type !== "single-task" && (
            <div>
              <label className="text-sm font-semibold text-gray-900 mb-3 block">
                Include Fields
              </label>
              <div className="grid grid-cols-2 gap-2">
                {taskFields.map((field) => (
                  <label
                    key={field.id}
                    className="flex items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={selectedFields.includes(field.id)}
                      onChange={() => toggleField(field.id)}
                      className="w-4 h-4 text-indigo-600 rounded"
                    />
                    <span className="text-gray-700">{field.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Filters - Only for Tasks */}
          {type === "tasks" && (
            <div>
              <label className="text-sm font-semibold text-gray-900 mb-3 block">
                Filters
              </label>
              <div className="space-y-2">
                <select
                  value={filters.taskStatus}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      taskStatus: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>

                <select
                  value={filters.priority}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      priority: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="">All Priorities</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>
          )}

          {/* Preview */}
          <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">
            💡 {selectedFields.length} fields will be included in your export
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-gray-200 bg-gray-50 sticky bottom-0">
          <button
            onClick={onClose}
            disabled={isExporting}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition-all disabled:opacity-50"
          >
            Cancel
          </button>
          <Button
            variant="primary"
            onClick={handleExport}
            isLoading={isExporting}
            className="flex-1"
          >
            📥 Download {format.toUpperCase()}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;
