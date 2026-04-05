import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Edit2,
  Trash2,
  CheckCircle,
  Calendar,
  Clock,
  Tag,
  AlertCircle,
  Download,
} from "lucide-react";
import { useTask, useCompleteTask, useDeleteTask } from "../../hooks/useTasks";
import { useExport } from "../../hooks/useExport";
import { usePageTitle } from "../../hooks/usePageTitle";
import Button from "../../components/ui/Button";
import ExportModal from "../../components/export/ExportModal";
import ExportProgressToast from "../../components/export/ExportProgressToast";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import TaskModal from "./components/TaskModal";
import Badge from "../../components/ui/Badge";
import {
  formatDate,
  formatRelativeDate,
  getPriorityLabel,
  getStatusLabel,
  calculateDaysUntilDue,
  truncateText,
} from "../../utils/helpers";

const TaskDetailPage = () => {
  usePageTitle();
  const { id } = useParams();
  const navigate = useNavigate();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  const { data: task, isLoading } = useTask(parseInt(id));
  const completeTaskMutation = useCompleteTask();
  const deleteTaskMutation = useDeleteTask();
  const { status, filename, exportSingleTask, isExporting } = useExport();

  if (isLoading) {
    return (
      <div className="flex-1 bg-gray-50 p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="h-12 bg-gray-200 rounded w-1/4 mb-8 animate-pulse" />
          <div className="grid grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 bg-gray-200 rounded animate-pulse"
                />
              ))}
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-16 bg-gray-200 rounded animate-pulse"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="flex-1 bg-gray-50 p-6 lg:p-8">
        <div className="max-w-4xl mx-auto text-center py-12">
          <p className="text-gray-600 mb-4">Task not found</p>
          <Button variant="primary" onClick={() => navigate("/tasks")}>
            Back to Tasks
          </Button>
        </div>
      </div>
    );
  }

  const isCompleted = task.status === "completed";
  const daysUntilDue = calculateDaysUntilDue(task.due_date);
  const isOverdue = daysUntilDue < 0 && !isCompleted;
  const isDueToday = daysUntilDue === 0;

  const priorityScoreColor = (score) => {
    if (score >= 0.8) return "text-red-600";
    if (score >= 0.6) return "text-orange-600";
    if (score >= 0.4) return "text-yellow-600";
    return "text-blue-600";
  };

  const handleDelete = async () => {
    await deleteTaskMutation.mutateAsync(task.id);
    setDeleteDialogOpen(false);
    navigate("/tasks");
  };

  return (
    <div className="flex-1 overflow-auto bg-gray-50">
      <div className="p-6 lg:p-8 max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate("/tasks")}
          className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Tasks
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h1
                className={`text-3xl font-bold mb-4 ${isCompleted ? "line-through text-gray-500" : "text-gray-900"}`}
              >
                {task.title}
              </h1>

              {/* Description */}
              {task.description && (
                <div className="prose prose-sm max-w-none">
                  <p className="text-gray-700 whitespace-pre-wrap">
                    {task.description}
                  </p>
                </div>
              )}

              {/* Tags */}
              {task.tags && task.tags.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">
                    Tags
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {task.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="inline-block px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Metadata Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Category */}
              {task.category && (
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <p className="text-xs font-semibold text-gray-600 uppercase mb-2">
                    Category
                  </p>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{
                        backgroundColor: task.category.color || "#6b7280",
                      }}
                    />
                    <p className="text-lg font-semibold text-gray-900">
                      {task.category.name}
                    </p>
                  </div>
                </div>
              )}

              {/* Estimated Time */}
              {task.estimated_minutes && (
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <p className="text-xs font-semibold text-gray-600 uppercase mb-2 flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    Estimated Time
                  </p>
                  <p className="text-lg font-semibold text-gray-900">
                    {Math.floor(task.estimated_minutes / 60)}h{" "}
                    {task.estimated_minutes % 60}m
                  </p>
                </div>
              )}

              {/* Created Date */}
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-600 uppercase mb-2">
                  Created
                </p>
                <p className="text-lg font-semibold text-gray-900">
                  {formatDate(task.created_at)}
                </p>
              </div>

              {/* Last Updated */}
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-600 uppercase mb-2">
                  Updated
                </p>
                <p className="text-lg font-semibold text-gray-900">
                  {formatRelativeDate(task.updated_at)}
                </p>
              </div>
            </div>

            {/* Comments Section (Placeholder) */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Comments
              </h3>
              <p className="text-gray-600">Comments feature coming soon</p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Status Card */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-xs font-semibold text-gray-600 uppercase mb-3">
                Status
              </p>
              <Badge
                variant={
                  task.status === "completed"
                    ? "success"
                    : task.status === "in_progress"
                      ? "info"
                      : "neutral"
                }
              >
                {getStatusLabel(task.status)}
              </Badge>
            </div>

            {/* Priority Card */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-xs font-semibold text-gray-600 uppercase mb-3">
                Priority
              </p>
              <Badge
                variant={
                  task.priority === "urgent"
                    ? "danger"
                    : task.priority === "high"
                      ? "warning"
                      : "info"
                }
              >
                {getPriorityLabel(task.priority)}
              </Badge>
            </div>

            {/* Due Date Card */}
            {task.due_date && (
              <div
                className={`rounded-xl border p-4 ${
                  isOverdue
                    ? "bg-red-50 border-red-200"
                    : isDueToday
                      ? "bg-orange-50 border-orange-200"
                      : "bg-white border-gray-200"
                }`}
              >
                <p className="text-xs font-semibold text-gray-600 uppercase mb-2 flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Due Date
                </p>
                <p
                  className={`text-lg font-semibold mb-1 ${
                    isOverdue
                      ? "text-red-900"
                      : isDueToday
                        ? "text-orange-900"
                        : "text-gray-900"
                  }`}
                >
                  {formatDate(task.due_date)}
                </p>
                <p
                  className={`text-sm ${
                    isOverdue
                      ? "text-red-700"
                      : isDueToday
                        ? "text-orange-700"
                        : "text-gray-600"
                  }`}
                >
                  {isOverdue && (
                    <span className="flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {Math.abs(daysUntilDue)} day
                      {Math.abs(daysUntilDue) !== 1 ? "s" : ""} overdue
                    </span>
                  )}
                  {isDueToday && <span>Due today</span>}
                  {!isOverdue && !isDueToday && (
                    <span>{formatRelativeDate(task.due_date)}</span>
                  )}
                </p>
              </div>
            )}

            {/* AI Score Card */}
            {task.ai_priority_score !== null && (
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-600 uppercase mb-3">
                  AI Priority Score
                </p>
                <div className="space-y-2">
                  <p
                    className={`text-3xl font-bold ${priorityScoreColor(task.ai_priority_score)}`}
                  >
                    {task.ai_priority_score.toFixed(2)}
                  </p>
                  <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full transition-all ${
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
                  <p className="text-xs text-gray-600">
                    {task.ai_priority_score >= 0.8
                      ? "Critical Priority"
                      : task.ai_priority_score >= 0.6
                        ? "High Priority"
                        : task.ai_priority_score >= 0.4
                          ? "Medium Priority"
                          : "Low Priority"}
                  </p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-2">
              {!isCompleted && (
                <Button
                  variant="success"
                  fullWidth
                  onClick={() => completeTaskMutation.mutate(task.id)}
                  isLoading={completeTaskMutation.isPending}
                >
                  <CheckCircle className="w-5 h-5" />
                  Mark Complete
                </Button>
              )}

              <Button
                variant="secondary"
                fullWidth
                onClick={() => setIsEditModalOpen(true)}
              >
                <Edit2 className="w-5 h-5" />
                Edit Task
              </Button>

              <Button
                variant="secondary"
                fullWidth
                onClick={() => setExportModalOpen(true)}
                isLoading={isExporting}
              >
                <Download className="w-5 h-5" />
                Export
              </Button>

              <Button
                variant="danger"
                fullWidth
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 className="w-5 h-5" />
                Delete
              </Button>
            </div>

            {/* Recurring Badge */}
            {task.is_recurring && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                <p className="text-xs font-semibold text-blue-700">
                  🔄 Recurring Task
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <TaskModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        mode="edit"
        initialData={task}
      />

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

      {/* Export Modal - Single Task */}
      <ExportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        type="single-task"
        taskId={task?.id}
        onExport={exportSingleTask}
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

export default TaskDetailPage;
