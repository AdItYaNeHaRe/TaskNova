import { MoreVertical, Trash2, Edit2, CheckCircle } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Badge from "../../../components/ui/Badge";
import {
  formatRelativeDate,
  truncateText,
  getStatusLabel,
  calculateDaysUntilDue,
  getPriorityLabel,
} from "../../../utils/helpers";
import { useCompleteTask, useDeleteTask } from "../../../hooks/useTasks";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";

const TaskListItem = ({ task, onEdit }) => {
  const navigate = useNavigate();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const completeTaskMutation = useCompleteTask();
  const deleteTaskMutation = useDeleteTask();

  const isOverdue = calculateDaysUntilDue(task.due_date) < 0;
  const isDueToday = calculateDaysUntilDue(task.due_date) === 0;
  const isCompleted = task.status === "completed";

  const priorityColors = {
    low: "#3b82f6",
    medium: "#eab308",
    high: "#f97316",
    urgent: "#ef4444",
  };

  const handleDelete = async () => {
    await deleteTaskMutation.mutateAsync(task.id);
    setDeleteDialogOpen(false);
  };

  return (
    <>
      <div
        className={`flex items-center gap-3 p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
          isCompleted ? "opacity-60" : ""
        }`}
      >
        {/* Priority Dot + Checkbox */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: priorityColors[task.priority] }}
          />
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
        </div>

        {/* Title + Category + Tags */}
        <div className="flex-1 min-w-0">
          <h3
            className={`font-medium text-gray-900 truncate ${
              isCompleted ? "line-through" : ""
            }`}
            onClick={() => navigate(`/tasks/${task.id}`)}
            style={{ cursor: "pointer" }}
          >
            {truncateText(task.title, 60)}
          </h3>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {task.category && (
              <div className="flex items-center gap-1 text-xs">
                <div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    backgroundColor: task.category.color || "#6b7280",
                  }}
                />
                <span className="text-gray-600">{task.category.name}</span>
              </div>
            )}
            {task.tags && task.tags.length > 0 && (
              <span className="text-xs text-gray-500">
                {task.tags.slice(0, 2).join(", ")}
                {task.tags.length > 2 ? `+${task.tags.length - 2}` : ""}
              </span>
            )}
          </div>
        </div>

        {/* AI Score */}
        {task.ai_priority_score !== null && (
          <div className="hidden md:flex items-center gap-1">
            <div className="w-12 h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full ${
                  task.ai_priority_score >= 0.8
                    ? "bg-red-500"
                    : task.ai_priority_score >= 0.6
                      ? "bg-orange-500"
                      : task.ai_priority_score >= 0.4
                        ? "bg-yellow-500"
                        : "bg-blue-500"
                }`}
                style={{
                  width: `${Math.min(task.ai_priority_score * 100, 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Due Date */}
        <span
          className={`hidden sm:inline text-xs font-medium flex-shrink-0 ${
            isOverdue && !isCompleted
              ? "text-red-600"
              : isDueToday
                ? "text-orange-600"
                : "text-gray-600"
          }`}
        >
          {formatRelativeDate(task.due_date)}
        </span>

        {/* Status Badge */}
        <div className="hidden sm:inline-flex">
          <Badge
            variant={task.status === "completed" ? "success" : "neutral"}
            size="sm"
          >
            {getStatusLabel(task.status)}
          </Badge>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => navigate(`/tasks/${task.id}`)}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            title="View details"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDeleteDialogOpen(true)}
            className="p-2 text-gray-400 hover:text-red-600 transition-colors"
            title="Delete task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Delete Confirm Dialog */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Delete Task"
        message="Are you sure you want to delete this task?"
        confirmLabel="Delete"
        isDangerous
        isLoading={deleteTaskMutation.isPending}
      />
    </>
  );
};

export default TaskListItem;
