import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { useCategories } from "../../../hooks/useTasks";
import { getPriorityLabel, getStatusLabel } from "../../../utils/helpers";

const TaskFilters = ({ filters, onFiltersChange, isOpen, onToggle }) => {
  const { data: categories } = useCategories();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // useCategories now returns a normalized array directly
  const categoryList = Array.isArray(categories) ? categories : [];

  const statusOptions = [
    { value: "", label: "All statuses" },
    { value: "todo", label: "To Do" },
    { value: "in_progress", label: "In Progress" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
  ];

  const priorityOptions = [
    { value: "", label: "All priorities" },
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
    { value: "urgent", label: "Urgent" },
  ];

  const sortOptions = [
    { value: "-created_at", label: "Created (newest)" },
    { value: "created_at", label: "Created (oldest)" },
    { value: "due_date", label: "Due Date" },
    { value: "-priority", label: "Priority" },
    { value: "-ai_priority_score", label: "AI Score" },
  ];

  const handleFilterChange = (key, value) => {
    onFiltersChange({
      ...filters,
      [key]: value || undefined,
    });
  };

  const hasActiveFilters = Object.values(filters).some((val) => val);

  const getActiveFilterChips = () => {
    const chips = [];
    if (filters.status)
      chips.push({
        key: "status",
        label: `Status: ${getStatusLabel(filters.status)}`,
      });
    if (filters.priority)
      chips.push({
        key: "priority",
        label: `Priority: ${getPriorityLabel(filters.priority)}`,
      });
    if (filters.category) {
      const cat = categoryList.find((c) => c.id === parseInt(filters.category));
      if (cat) chips.push({ key: "category", label: `Category: ${cat.name}` });
    }
    if (filters.due_date_before)
      chips.push({
        key: "due_date_before",
        label: `Due Before: ${filters.due_date_before}`,
      });
    if (filters.due_date_after)
      chips.push({
        key: "due_date_after",
        label: `Due After: ${filters.due_date_after}`,
      });
    return chips;
  };

  const activeChips = getActiveFilterChips();

  return (
    <div className="mb-6">
      {/* Mobile Toggle */}
      <div className="lg:hidden mb-4">
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg font-medium text-sm"
        >
          <ChevronDown
            className={`w-4 h-4 transition-transform ${isMobileOpen ? "rotate-180" : ""}`}
          />
          Filters {hasActiveFilters && `(${activeChips.length})`}
        </button>
      </div>

      {/* Filter Controls */}
      <div
        className={`${isMobileOpen ? "block" : "hidden lg:grid"} grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-4`}
      >
        {/* Status */}
        <select
          value={filters.status || ""}
          onChange={(e) => handleFilterChange("status", e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 text-sm bg-white"
        >
          {statusOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Priority */}
        <select
          value={filters.priority || ""}
          onChange={(e) => handleFilterChange("priority", e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 text-sm bg-white"
        >
          {priorityOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Category */}
        <select
          value={filters.category || ""}
          onChange={(e) => handleFilterChange("category", e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 text-sm bg-white"
        >
          <option value="">All categories</option>
          {categoryList.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        {/* Due Before */}
        <input
          type="date"
          value={filters.due_date_before || ""}
          onChange={(e) =>
            handleFilterChange("due_date_before", e.target.value)
          }
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 text-sm"
        />

        {/* Sort */}
        <select
          value={filters.ordering || "-created_at"}
          onChange={(e) => handleFilterChange("ordering", e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 text-sm bg-white"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          {activeChips.map((chip) => (
            <div
              key={chip.key}
              className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm"
            >
              {chip.label}
              <button
                onClick={() => handleFilterChange(chip.key, undefined)}
                className="text-indigo-500 hover:text-indigo-700"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
          <button
            onClick={() => onFiltersChange({})}
            className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
};

export default TaskFilters;
