import { useState } from "react";
import { AlertCircle } from "lucide-react";

const CategoryDeleteDialog = ({ isOpen, onClose, category, onConfirm }) => {
  const [taskAction, setTaskAction] = useState("keep");
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen || !category) return null;

  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      await onConfirm(taskAction);
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
          {/* Header */}
          <div className="flex items-center gap-3 p-6 border-b border-gray-100">
            <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0" />
            <h2 className="text-xl font-semibold text-gray-800">
              Delete Category
            </h2>
          </div>

          {/* Content */}
          <div className="p-6 space-y-4">
            <p className="text-gray-700">
              This will remove the category from{" "}
              <span className="font-semibold">{category.task_count || 0}</span>{" "}
              task{(category.task_count || 0) !== 1 ? "s" : ""}.
            </p>

            {/* Task Handling Options */}
            <div className="space-y-3 bg-gray-50 p-4 rounded-lg">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="taskAction"
                  value="keep"
                  checked={taskAction === "keep"}
                  onChange={(e) => setTaskAction(e.target.value)}
                  className="w-4 h-4"
                />
                <span className="text-gray-700">
                  <span className="font-medium">Keep tasks</span>
                  <p className="text-sm text-gray-600">
                    (Set to Uncategorized)
                  </p>
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="taskAction"
                  value="delete"
                  checked={taskAction === "delete"}
                  onChange={(e) => setTaskAction(e.target.value)}
                  className="w-4 h-4"
                />
                <span className="text-gray-700">
                  <span className="font-medium">Delete all tasks</span>
                  <p className="text-sm text-gray-600">
                    (This cannot be undone)
                  </p>
                </span>
              </label>
            </div>
          </div>

          {/* Footer */}
          <div className="flex gap-3 p-6 border-t border-gray-100">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
            >
              {isLoading ? "Deleting..." : "Delete Category"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default CategoryDeleteDialog;
