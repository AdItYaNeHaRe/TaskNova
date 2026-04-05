import { useState, useCallback } from "react";
import { Plus, Grid3x3, List } from "lucide-react";
import { usePageTitle } from "../../hooks/usePageTitle";
import { useTaskList } from "../../hooks/useTasks";
import { useExport } from "../../hooks/useExport";
import Button from "../../components/ui/Button";
import ExportButton from "../../components/export/ExportButton";
import ExportModal from "../../components/export/ExportModal";
import ExportProgressToast from "../../components/export/ExportProgressToast";
import TaskFilters from "./components/TaskFilters";
import TaskSearch from "./components/TaskSearch";
import TaskCard from "./components/TaskCard";
import TaskListItem from "./components/TaskListItem";
import TaskModal from "./components/TaskModal";

const TasksPage = () => {
  usePageTitle();

  const [view, setView] = useState(() => {
    return localStorage.getItem("tasksView") || "grid";
  });
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState({});
  const [search, setSearch] = useState("");
  const [ordering, setOrdering] = useState("-created_at");
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  const { data, isLoading, error } = useTaskList(
    filters,
    search,
    ordering,
    page,
  );
  const { status, filename, exportTasks, isExporting } = useExport();

  const handleViewChange = (newView) => {
    setView(newView);
    localStorage.setItem("tasksView", newView);
  };

  const handleFiltersChange = useCallback((newFilters) => {
    // Extract ordering separately if included
    const { ordering: newOrdering, ...restFilters } = newFilters;
    if (newOrdering) setOrdering(newOrdering);
    setFilters(restFilters);
    setPage(1);
  }, []);

  // Normalize paginated or plain array response
  const tasks = Array.isArray(data)
    ? data
    : Array.isArray(data?.results)
      ? data.results
      : [];
  const totalCount = data?.count || tasks.length;
  const totalPages =
    data?.total_pages || data?.pages || Math.ceil(totalCount / 20) || 1;
  const hasActiveFilters = Object.values(filters).some((val) => val);

  return (
    <div className="flex-1 overflow-auto bg-gray-50">
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">
              My Tasks
            </h1>
            <p className="text-gray-600 mt-1">
              {totalCount} task{totalCount !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex gap-3">
            <ExportButton
              type="tasks"
              onClick={() => setExportModalOpen(true)}
              isLoading={isExporting}
            />
            <Button variant="primary" onClick={() => setIsModalOpen(true)}>
              <Plus className="w-5 h-5" />
              New Task
            </Button>
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => handleViewChange("grid")}
            className={`p-2 rounded-lg transition-colors ${
              view === "grid"
                ? "bg-indigo-100 text-indigo-600"
                : "text-gray-600 hover:bg-gray-100"
            }`}
            title="Grid view"
          >
            <Grid3x3 className="w-5 h-5" />
          </button>
          <button
            onClick={() => handleViewChange("list")}
            className={`p-2 rounded-lg transition-colors ${
              view === "list"
                ? "bg-indigo-100 text-indigo-600"
                : "text-gray-600 hover:bg-gray-100"
            }`}
            title="List view"
          >
            <List className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <TaskSearch onSearch={setSearch} />

        {/* Filters */}
        <TaskFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          isOpen={filterOpen}
          onToggle={() => setFilterOpen(!filterOpen)}
        />

        {/* Loading Skeletons */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-white rounded-xl h-48 animate-pulse border border-gray-200"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
            Failed to load tasks. Please try again.
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && tasks.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-indigo-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {search || hasActiveFilters ? "No tasks found" : "No tasks yet"}
            </h3>
            <p className="text-gray-600 mb-6">
              {search || hasActiveFilters
                ? "Try adjusting your filters or search terms"
                : "Create your first task to get started"}
            </p>
            {!search && !hasActiveFilters && (
              <Button variant="primary" onClick={() => setIsModalOpen(true)}>
                <Plus className="w-5 h-5" />
                Create your first task
              </Button>
            )}
          </div>
        )}

        {/* Task Grid / List */}
        {!isLoading && !error && tasks.length > 0 && (
          <>
            {view === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {tasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-lg border border-gray-200 mb-8 overflow-hidden">
                {tasks.map((task) => (
                  <TaskListItem key={task.id} task={task} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-sm text-gray-600">
                  Page {page} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode="create"
      />

      {/* Export Modal */}
      <ExportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        type="tasks"
        currentFilters={filters}
        onExport={exportTasks}
        isExporting={isExporting}
      />

      {/* Export Progress Toast */}
      {status && (
        <ExportProgressToast
          status={status}
          filename={filename}
          onDismiss={() => {}}
        />
      )}
    </div>
  );
};

export default TasksPage;
