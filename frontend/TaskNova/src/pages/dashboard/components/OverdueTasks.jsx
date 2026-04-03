import { AlertTriangle, CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Badge from "../../../components/ui/Badge";
import Button from "../../../components/ui/Button";
import { getPriorityLabel, truncateText } from "../../../utils/helpers";
import * as taskService from "../../../services/taskService";
import toast from "react-hot-toast";

const OverdueTasksSkeleton = () => (
  <div className="bg-white rounded-xl border border-gray-200 border-red-300 p-6 bg-red-50">
    <div className="h-6 bg-red-200 rounded w-40 mb-6 animate-pulse" />
    <div className="space-y-3">
      {[1, 2].map((i) => (
        <div key={i} className="h-16 bg-red-100 rounded-lg animate-pulse" />
      ))}
    </div>
  </div>
);

const OverdueTasks = ({ data, isLoading, onTaskUpdate }) => {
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

  const calculateDaysOverdue = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = today - due;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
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

  if (isLoading) return <OverdueTasksSkeleton />;

  const tasks = (data || []).slice(0, 5);

  return (
    <div
      className={`rounded-xl border p-6 ${
        tasks.length > 0
          ? "bg-red-50 border-red-300"
          : "bg-green-50 border-green-300"
      }`}
    >
      <div className="flex items-center gap-2 mb-6">
        <AlertTriangle
          className={`w-5 h-5 ${
            tasks.length > 0 ? "text-red-600" : "text-green-600"
          }`}
        />
        <h3
          className={`text-lg font-semibold ${
            tasks.length > 0 ? "text-red-900" : "text-green-900"
          }`}
        >
          Overdue
        </h3>
      </div>

      {tasks.length > 0 ? (
        <div className="space-y-2">
          {tasks.map((task) => {
            const daysOverdue = calculateDaysOverdue(task.due_date);
            return (
              <div
                key={task.id}
                className="flex items-center justify-between gap-3 p-3 bg-white border border-red-200 rounded-lg"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-red-900 truncate">
                    {truncateText(task.title, 40)}
                  </p>
                  <p className="text-xs text-red-700 mt-1">
                    {daysOverdue} day{daysOverdue !== 1 ? "s" : ""} overdue
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge
                      variant={getPriorityBadgeVariant(task.priority)}
                      size="sm"
                    >
                      {getPriorityLabel(task.priority)}
                    </Badge>
                  </div>
                </div>

                <button
                  onClick={() => handleCompleteTask(task.id)}
                  className="flex-shrink-0 p-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg transition-colors"
                  title="Mark as complete"
                >
                  <CheckCircle className="w-5 h-5" />
                </button>
              </div>
            );
          })}

          {data && data.length > 5 && (
            <button
              onClick={() => navigate("/tasks")}
              className="w-full text-center text-sm text-red-600 hover:text-red-700 font-medium py-2 mt-2"
            >
              View all →
            </button>
          )}
        </div>
      ) : (
        <div className="text-center py-6">
          <CheckCircle className="w-12 h-12 text-green-300 mx-auto mb-3" />
          <p className="text-green-900 font-medium">
            No overdue tasks. Great work!
          </p>
          <p className="text-green-700 text-sm mt-1">
            You're staying on top of things
          </p>
        </div>
      )}
    </div>
  );
};

export default OverdueTasks;
