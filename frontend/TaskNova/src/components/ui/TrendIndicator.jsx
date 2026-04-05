/**
 * Trend Indicator Component
 * Shows direction (up/down) with percentage change
 */
import { TrendingUp, TrendingDown } from "lucide-react";

const TrendIndicator = ({ value = 0, isPositive = true, label = "" }) => {
  const Icon = isPositive ? TrendingUp : TrendingDown;
  const color = isPositive ? "text-green-600" : "text-red-600";
  const bgColor = isPositive ? "bg-green-100" : "bg-red-100";

  return (
    <div className="flex items-center gap-2">
      <div className={`${bgColor} p-1 rounded`}>
        <Icon className={`${color} w-4 h-4`} />
      </div>
      <div>
        <p className={`text-sm font-semibold ${color}`}>
          {isPositive ? "+" : ""}
          {value}%
        </p>
        {label && <p className="text-xs text-gray-500">{label}</p>}
      </div>
    </div>
  );
};

export default TrendIndicator;
