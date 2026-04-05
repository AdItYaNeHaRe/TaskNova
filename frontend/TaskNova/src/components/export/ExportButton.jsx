import { Download } from "lucide-react";

const ExportButton = ({
  type = "tasks",
  taskId = null,
  variant = "outline",
  onClick,
  isLoading = false,
}) => {
  const baseClasses =
    "inline-flex items-center gap-2 rounded-lg font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed";

  const variantClasses = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700 px-4 py-2",
    outline:
      "border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 px-4 py-2",
    ghost: "text-gray-600 hover:bg-gray-100 p-2",
  };

  return (
    <button
      onClick={onClick}
      disabled={isLoading}
      className={`${baseClasses} ${variantClasses[variant]}`}
      title={type === "single-task" ? "Export this task" : `Export ${type}`}
    >
      <Download className="w-4 h-4" />
      {variant !== "ghost" && <span>Export</span>}
    </button>
  );
};

export default ExportButton;
