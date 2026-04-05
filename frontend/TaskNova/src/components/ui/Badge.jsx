/**
 * Badge/Pill Component
 * Enhance design system with solid and soft variants
 */
const Badge = ({
  variant = "info",
  size = "md",
  style = "soft",
  children,
  icon = null,
}) => {
  // Solid variants (for high emphasis)
  const solidVariants = {
    success: "bg-green-600 text-white",
    warning: "bg-amber-600 text-white",
    danger: "bg-red-600 text-white",
    info: "bg-blue-600 text-white",
    primary: "bg-indigo-600 text-white",
    neutral: "bg-gray-600 text-white",
  };

  // Soft variants (for low emphasis)
  const softVariants = {
    success: "bg-green-100 text-green-800 border border-green-300",
    warning: "bg-amber-100 text-amber-800 border border-amber-300",
    danger: "bg-red-100 text-red-800 border border-red-300",
    info: "bg-blue-100 text-blue-800 border border-blue-300",
    primary: "bg-indigo-100 text-indigo-800 border border-indigo-300",
    neutral: "bg-gray-100 text-gray-800 border border-gray-300",
  };

  const sizeClasses = {
    sm: "px-2 py-1 text-xs",
    md: "px-3 py-1.5 text-sm",
    lg: "px-4 py-2 text-base",
  };

  const variantMap = style === "solid" ? solidVariants : softVariants;
  const selectedVariant = variantMap[variant] || variantMap.info;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap transition-all ${selectedVariant} ${sizeClasses[size]}`}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </span>
  );
};

export default Badge;
