import { Edit2, Trash2 } from "lucide-react";
import { ICON_MAP } from "../../utils/iconMap";
import CategoryStatsBar from "./CategoryStatsBar";

const CategoryCard = ({ category, onEdit, onDelete }) => {
  const Icon = category.icon ? ICON_MAP[category.icon] : null;

  return (
    <div
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 transition-all hover:shadow-md"
      style={{
        borderLeftWidth: "4px",
        borderLeftColor: category.color || "#3B82F6",
      }}
    >
      {/* Header Section */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {/* Colored Circle Icon */}
          <div
            className="flex items-center justify-center rounded-full w-12 h-12 flex-shrink-0"
            style={{ backgroundColor: category.color }}
          >
            {Icon ? (
              <Icon className="w-6 h-6 text-white" />
            ) : (
              <span className="text-white font-bold text-lg">
                {category.name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          {/* Title and Task Count */}
          <div>
            <h3 className="font-semibold text-gray-800 text-lg">
              {category.name}
            </h3>
            <p className="text-sm text-gray-600">
              {category.task_count || 0} task
              {(category.task_count || 0) !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Description */}
      {category.description && (
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
          {category.description}
        </p>
      )}

      {/* Stats Bar */}
      <div className="mb-4">
        <CategoryStatsBar
          total={category.task_count || 0}
          completed={category.completed_count || 0}
          rate={category.completion_rate || 0}
          color={category.color}
        />
      </div>

      {/* Stats Row */}
      <div className="text-xs text-gray-500 mb-4 flex justify-between">
        <span>{category.completed_count || 0} completed</span>
        <span>{category.completion_rate || 0}%</span>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => onEdit(category)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
        >
          <Edit2 size={16} />
          Edit
        </button>
        <button
          onClick={() => onDelete(category)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
        >
          <Trash2 size={16} />
          Delete
        </button>
      </div>
    </div>
  );
};

export default CategoryCard;
