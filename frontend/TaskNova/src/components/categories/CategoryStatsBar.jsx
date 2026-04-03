const CategoryStatsBar = ({
  total = 0,
  completed = 0,
  rate = 0,
  color = "#3B82F6",
}) => {
  return (
    <div className="space-y-2">
      {/* Progress Bar */}
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${Math.min(rate, 100)}%`,
            backgroundColor: color,
          }}
        />
      </div>

      {/* Stats Text */}
      <p className="text-sm text-gray-600">
        <span className="font-semibold text-gray-800">{completed}</span> of{" "}
        <span className="font-semibold text-gray-800">{total}</span> tasks
        completed
      </p>
    </div>
  );
};

export default CategoryStatsBar;
