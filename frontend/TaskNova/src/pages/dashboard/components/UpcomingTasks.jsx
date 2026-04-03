import { Calendar, CheckSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Badge from "../../../components/ui/Badge";
import EmptyState from "../../../components/ui/EmptyState";
import {
  formatDate,
  formatRelativeDate,
  getPriorityLabel,
  truncateText,
} from "../../../utils/helpers";
import * as taskService from "../../../services/taskService";
import toast from "react-hot-toast";

const UpcomingTasksSkeleton = () => (
  <div className="bg-white rounded-xl border border-gray-200 p-6">
    <div className="h-6 bg-gray-200 rounded w-40 mb-6 animate-pulse" />
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
      ))}
    </div>
  </div>
);

const UpcomingTasks = ({ data, isLoading, onTaskUpdate }) => {
  const navigate = useNavigate();

  const getPriorityBadgeVariant = (priority) => {
    const variants = {
      low: "info",
      medium: "warning",
      high: "warning",
      urgent: "danger",
    };
    return variants[priority] || "info";
  };

  const isOverdueOrToday = (dueDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    return due <= today;
  };

  const isTomorrow = (dueDate) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    return due.getTime() === tomorrow.getTime();
  };

  const handleCompleteTask = async (taskId) => {
    try {
      await taskService.completeTask(taskId);
      toast.success("Task completed! 🎉");
      if (onTaskUpdate) onTaskUpdate();
    } catch (error) {
      toast.error("Failed to complete task");
    }
  };

  if (isLoading) return <UpcomingTasksSkeleton />;

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-6">
          <Calendar className="w-5 h-5 text-indigo-600" />
          <h3 className="text-lg font-semibold text-gray-900">Due This Week</h3>
        </div>
        <div className="py-12">
          <EmptyState
            icon={CheckSquare}
            title="You're all clear this week!"
            description="No tasks due soon"
          />
        </div>
      </div>
    );
  }

  // Group tasks by day
  const groupedTasks = data.reduce((acc, task) => {
    const date = new Date(task.due_date);
    const dateStr = formatDate(task.due_date);
    if (!acc[dateStr]) {
      acc[dateStr] = [];
    }
    acc[dateStr].push(task);
    return acc;
  }, {});

  const getDayLabel = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(dateStr);
    dueDate.setHours(0, 0, 0, 0);

    if (dueDate.getTime() === today.getTime()) return "Today";

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (dueDate.getTime() === tomorrow.getTime()) return "Tomorrow";

    return dateStr;
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-6">
        <Calendar className="w-5 h-5 text-indigo-600" />
        <h3 className="text-lg font-semibold text-gray-900">Due This Week</h3>
      </div>

      <div className="space-y-4 max-h-96 overflow-y-auto">
        {Object.entries(groupedTasks).map(([dateStr, tasks]) => (
          <div key={dateStr}>
            <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
              {getDayLabel(dateStr)}
            </p>
            <div className="space-y-2 mb-3">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-3 p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  {/* Checkbox */}
                  <button
                    onClick={() => handleCompleteTask(task.id)}
                    className="flex-shrink-0 mt-1 w-5 h-5 border-2 border-indigo-600 rounded transition-colors hover:bg-indigo-50"
                  />

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {truncateText(task.title, 40)}
                    </p>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {task.category && (
                        <div className="flex items-center gap-1">
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{
                              backgroundColor: task.category.color || "#6b7280",
                            }}
                          />
                          <span className="text-xs text-gray-600">
                            {task.category.name}
                          </span>
                        </div>
                      )}
                      <Badge
                        variant={getPriorityBadgeVariant(task.priority)}
                        size="sm"
                      >
                        {getPriorityLabel(task.priority)}
                      </Badge>
                      <span
                        className={`text-xs font-medium ${
                          isOverdueOrToday(task.due_date) ||
                          isTomorrow(task.due_date)
                            ? "text-red-600"
                            : "text-gray-600"
                        }`}
                      >
                        {formatRelativeDate(task.due_date)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <button
          onClick={() => navigate("/tasks")}
          className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
        >
          View all tasks →
        </button>
      </div>
    </div>
  );
};

export default UpcomingTasks;
