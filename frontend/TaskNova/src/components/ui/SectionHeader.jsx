/**
 * Section Header Component
 * Styled header with icon, title, subtitle, and status badge
 */
import Badge from "./Badge";

const SectionHeader = ({
  icon: Icon,
  title,
  subtitle = null,
  status = null,
  statusVariant = "neutral",
  divider = true,
}) => {
  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-indigo-100 text-indigo-600">
              <Icon size={24} />
            </div>
          )}
          <div>
            <h3 className="text-xl font-bold text-gray-900">{title}</h3>
            {subtitle && (
              <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
            )}
          </div>
        </div>

        {status && (
          <Badge variant={statusVariant} style="soft" size="sm">
            {status}
          </Badge>
        )}
      </div>

      {divider && (
        <div className="h-px bg-gradient-to-r from-gray-200 to-transparent mb-6" />
      )}
    </>
  );
};

export default SectionHeader;
