const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  variant = "default",
}) => {
  const isCompact = variant === "compact";

  return (
    <div
      className={`flex flex-col items-center justify-center px-4 ${
        isCompact ? "py-6" : "py-12"
      }`}
    >
      {Icon && (
        <div className={`mb-3 text-gray-400 ${isCompact ? "" : ""}`}>
          <Icon size={isCompact ? 36 : 48} />
        </div>
      )}

      <h3
        className={`font-semibold text-gray-900 mb-2 ${isCompact ? "text-base" : "text-lg"}`}
      >
        {title}
      </h3>

      {description && (
        <p
          className={`text-gray-500 text-center ${isCompact ? "text-xs mb-4" : "text-sm mb-6"} max-w-sm`}
        >
          {description}
        </p>
      )}

      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
