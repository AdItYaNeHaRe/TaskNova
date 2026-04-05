import Spinner from "./Spinner";

const Button = ({
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled = false,
  onClick,
  type = "button",
  fullWidth = false,
  children,
  ...props
}) => {
  const baseClasses =
    "font-semibold rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2";

  const variantClasses = {
    primary:
      "bg-gradient-to-r from-indigo-500 to-indigo-600 hover:shadow-lg hover:from-indigo-600 hover:to-indigo-700 text-white focus:ring-indigo-500 active:scale-95",
    secondary:
      "bg-white border-2 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 hover:shadow-md focus:ring-indigo-500 active:scale-95",
    danger:
      "bg-gradient-to-r from-red-500 to-red-600 hover:shadow-lg hover:from-red-600 hover:to-red-700 text-white focus:ring-red-500 active:scale-95",
    ghost:
      "text-indigo-600 hover:bg-indigo-50 hover:shadow-sm focus:ring-indigo-500 active:scale-95",
  };

  const sizeClasses = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-lg",
  };

  const widthClass = fullWidth ? "w-full" : "";

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      onClick={onClick}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${widthClass}`}
      {...props}
    >
      {isLoading && (
        <Spinner
          size="sm"
          color={variant === "secondary" ? "indigo" : "white"}
        />
      )}
      {children}
    </button>
  );
};

export default Button;
