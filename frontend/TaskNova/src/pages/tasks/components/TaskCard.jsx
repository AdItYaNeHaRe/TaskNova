import { Clock, MoreVertical, CheckCircle } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Badge from "../../../components/ui/Badge";
import {
  formatRelativeDate,
  truncateText,
  getPriorityLabel,
  getStatusLabel,
  calculateDaysUntilDue,
} from "../../../utils/helpers";
import { useCompleteTask, useDeleteTask } from "../../../hooks/useTasks";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";

const TaskCard = ({ task }) => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const completeTaskMutation = useCompleteTask();
  const deleteTaskMutation = useDeleteTask();

  const isOverdue = calculateDaysUntilDue(task.due_date) < 0;
  const isDueToday = calculateDaysUntilDue(task.due_date) === 0;
  const isCompleted = task.status === "completed";

  const getPriorityColor = (priority) => {
    const colors = {
      low: "border-l-blue-500",
      medium: "border-l-yellow-500",
      high: "border-l-orange-500",
      urgent: "border-l-red-500",
    };
    return colors[priority] || "border-l-gray-500";
  };

  const getPriorityScoreColor = (score) => {
    if (score >= 0.8) return "bg-red-500";
    if (score >= 0.6) return "bg-orange-500";
    if (score >= 0.4) return "bg-yellow-500";
    return "bg-blue-500";
  };

  const handleDelete = async () => {
    await deleteTaskMutation.mutateAsync(task.id);
    setDeleteDialogOpen(false);
  };

  return (
    <>
      <div
        className={`rounded-xl border bg-white hover:shadow-md transition-all ${
          isCompleted ? "opacity-60" : ""
        } ${isOverdue && !isCompleted ? "bg-red-50" : ""}`}
        style={{
          borderLeft: "4px solid",
          borderLeftColor:
            {
              low: "#3b82f6",
              medium: "#eab308",
              high: "#f97316",
              urgent: "#ef4444",
            }[task.priority] || "#d1d5db",
        }}
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-100 flex items-start justify-between">
          <div className="flex-1">
            <h3
              className={`font-semibold text-gray-900 line-clamp-2 ${
                isCompleted ? "line-through" : ""
              }`}
            >
              {truncateText(task.title, 50)}
            </h3>
          </div>

          {/* Checkbox & Menu */}
          <div className="flex items-center gap-2 ml-2">
            <button
              onClick={() => completeTaskMutation.mutate(task.id)}
              className={`p-1 rounded transition-colors ${
                isCompleted
                  ? "bg-green-100 text-green-600"
                  : "text-gray-400 hover:bg-gray-100"
              }`}
            >
              <CheckCircle className="w-5 h-5" />
            </button>

            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <MoreVertical className="w-5 h-5" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-40 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                  <button
                    onClick={() => {
                      navigate(`/tasks/${task.id}`);
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => setDeleteDialogOpen(true)}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-gray-200"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          {/* AI Score */}
          {task.ai_priority_score !== null && (
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-medium text-gray-600">
                  AI Score
                </span>
                <span className="text-xs font-semibold text-gray-900">
                  {task.ai_priority_score.toFixed(2)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-full transition-all ${getPriorityScoreColor(
                    task.ai_priority_score,
                  )}`}
                  style={{
                    width: `${Math.min(task.ai_priority_score * 100, 100)}%`,
                  }}
                />
              </div>
            </div>
          )}

          {/* Category */}
          {task.category && (
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: task.category.color || "#6b7280" }}
              />
              <span className="text-xs text-gray-600">
                {task.category.name}
              </span>
            </div>
          )}

          {/* Description */}
          {task.description && (
            <p className="text-sm text-gray-600">
              {truncateText(task.description, 80)}
            </p>
          )}

          {/* Tags */}
          {task.tags && task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {task.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="inline-block px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Estimated Time */}
          {task.estimated_minutes && (
            <div className="flex items-center gap-1 text-xs text-gray-600">
              <Clock className="w-4 h-4" />
              {Math.floor(task.estimated_minutes / 60)}h{" "}
              {task.estimated_minutes % 60}m
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-gray-50 rounded-b-[10px] flex items-center justify-between gap-2 flex-wrap">
          <div>
            <span
              className={`text-xs font-medium ${
                isOverdue && !isCompleted
                  ? "text-red-600"
                  : isDueToday
                    ? "text-orange-600"
                    : "text-gray-600"
              }`}
            >
              {formatRelativeDate(task.due_date)}
            </span>
          </div>
          <Badge
            variant={
              task.status === "completed"
                ? "success"
                : task.status === "in_progress"
                  ? "info"
                  : task.status === "cancelled"
                    ? "neutral"
                    : "neutral"
            }
            size="sm"
          >
            {getStatusLabel(task.status)}
          </Badge>
        </div>
      </div>

      {/* Delete Confirm Dialog */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Delete Task"
        message="Are you sure you want to delete this task? This action cannot be undone."
        confirmLabel="Delete"
        isDangerous
        isLoading={deleteTaskMutation.isPending}
      />
    </>
  );
};

export default TaskCard;
