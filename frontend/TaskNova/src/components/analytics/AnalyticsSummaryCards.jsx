import { CheckCircle2, TrendingUp, Flame, Award } from "lucide-react";

const StatCard = ({
  icon: Icon,
  label,
  value,
  change,
  isPositive,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-8 bg-gray-200 rounded w-3/4"></div>
          <div className="h-3 bg-gray-100 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="p-3 bg-indigo-100 rounded-lg">
          <Icon className="w-6 h-6 text-indigo-600" />
        </div>
        {change !== undefined && (
          <div
            className={`text-sm font-semibold ${isPositive ? "text-green-600" : "text-red-600"}`}
          >
            {isPositive ? "+" : ""}
            {change}%
          </div>
        )}
      </div>
      <p className="text-gray-600 text-sm mb-1">{label}</p>
      <p className="text-3xl font-bold text-gray-900 mb-2">{value}</p>
      <p className="text-gray-500 text-xs">vs previous period</p>
    </div>
  );
};

const AnalyticsSummaryCards = ({ data, isLoading }) => {
  if (!data && !isLoading) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <StatCard
        icon={CheckCircle2}
        label="Completed"
        value={data?.total_completed || 0}
        change={data?.vs_previous?.total_completed_change}
        isPositive={(data?.vs_previous?.total_completed_change || 0) >= 0}
        isLoading={isLoading}
      />
      <StatCard
        icon={TrendingUp}
        label="Daily Average"
        value={data?.daily_average?.toFixed(1) || "0"}
        change={null}
        isLoading={isLoading}
      />
      <StatCard
        icon={Flame}
        label="Current Streak"
        value={data?.current_streak || 0}
        change={null}
        isLoading={isLoading}
      />
      <StatCard
        icon={Award}
        label="Completion Rate"
        value={`${data?.completion_rate?.toFixed(1) || 0}%`}
        change={data?.vs_previous?.completion_rate_change}
        isPositive={(data?.vs_previous?.completion_rate_change || 0) >= 0}
        isLoading={isLoading}
      />
    </div>
  );
};

export default AnalyticsSummaryCards;
