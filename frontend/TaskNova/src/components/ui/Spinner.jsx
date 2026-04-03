const Spinner = ({ size = "md", color = "indigo" }) => {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-10 h-10",
  };

  const colorClasses = {
    indigo: "border-indigo-200 border-t-indigo-600",
    white: "border-white border-opacity-20 border-t-white",
  };

  return (
    <div className="flex items-center justify-center">
      <div
        className={`${sizeClasses[size]} border-4 rounded-full animate-spin ${colorClasses[color]}`}
      />
    </div>
  );
};

export default Spinner;
