import { CheckSquare, CheckCircle, AlertCircle, Flame } from "lucide-react";
import StatsRowSkeleton from "./StatsRowSkeleton";
import TrendIndicator from "../../../components/ui/TrendIndicator";
import Sparkline from "../../../components/ui/Sparkline";

const StatCard = ({
  icon: Icon,
  label,
  value,
  suffix = "",
  gradient = "gradient-primary",
  trend = { value: 0, isPositive: true },
  sparklineData = [],
}) => (
  <div className="group relative bg-white rounded-xl border border-gray-200 p-6 hover-scale overflow-hidden">
    {/* Gradient Background Accent */}
    <div
      className={`absolute -top-10 -right-10 w-40 h-40 ${gradient} opacity-5 rounded-full blur-2xl group-hover:opacity-10 transition-opacity`}
    />

    <div className="relative z-10">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div
          className={`w-12 h-12 rounded-lg flex items-center justify-center ${gradient} bg-opacity-10 group-hover:scale-110 transition-transform`}
        >
          <Icon
            className={`w-6 h-6 ${gradient} bg-clip-text text-transparent`}
          />
        </div>
        {trend.value !== 0 && (
          <TrendIndicator value={trend.value} isPositive={trend.isPositive} />
        )}
      </div>

      {/* Value */}
      <div className="mb-3">
        <div className="text-3xl font-bold text-gray-900">
          {value}
          {suffix && (
            <span className="text-lg text-gray-500 ml-2">{suffix}</span>
          )}
        </div>
        <p className="text-sm text-gray-600">{label}</p>
      </div>

      {/* Sparkline */}
      {sparklineData && sparklineData.length > 0 && (
        <div className="mt-4 -mx-6 px-2">
          <Sparkline data={sparklineData} height={35} color="#6366f1" />
        </div>
      )}
    </div>
  </div>
);

const ProductivityRing = ({ score = 0 }) => {
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? "#10b981" : score >= 60 ? "#f59e0b" : "#ef4444";

  return (
    <div className="flex flex-col items-center gap-3">
      <svg width="120" height="120" className="transform -rotate-90">
        <circle
          cx="60"
          cy="60"
          r="45"
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="8"
        />
        <circle
          cx="60"
          cy="60"
          r="45"
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.5s ease" }}
        />
        <text
          x="60"
          y="75"
          textAnchor="middle"
          fontSize="24"
          fontWeight="bold"
          fill="#111827"
        >
          {score}%
        </text>
      </svg>
      <p className="text-sm text-gray-600 text-center">Productivity Score</p>
    </div>
  );
};

const DailyGoalProgress = ({ completed = 0, goal = 5 }) => {
  const progress = Math.min((completed / goal) * 100, 100);

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium text-gray-700">Daily Goal</p>
        <p className="text-xs text-gray-600">
          {completed} / {goal}
        </p>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
        <div
          className="h-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

const StatsRow = ({ data, isLoading }) => {
  if (isLoading) return <StatsRowSkeleton />;

  if (!data)
    return (
      <div className="text-center text-gray-500">Unable to load stats</div>
    );

  // Mock sparkline data for demonstration
  const generateSparklineData = () => [
    { value: 2 },
    { value: 3 },
    { value: 2 },
    { value: 4 },
    { value: 5 },
    { value: 4 },
    { value: 6 },
  ];

  const stats = [
    {
      icon: CheckSquare,
      gradient: "gradient-primary",
      label: "Total Tasks",
      value: data.total_tasks || 0,
      trend: { value: 12, isPositive: true },
      sparklineData: generateSparklineData(),
    },
    {
      icon: CheckCircle,
      gradient: "gradient-success",
      label: "Completed Today",
      value: data.completed_today || 0,
      trend: { value: 8, isPositive: true },
      sparklineData: generateSparklineData(),
    },
    {
      icon: AlertCircle,
      gradient: data.overdue_count > 0 ? "gradient-danger" : "gradient-success",
      label: "Overdue Tasks",
      value: data.overdue_count || 0,
      trend: { value: 5, isPositive: false },
      sparklineData: generateSparklineData(),
    },
    {
      icon: Flame,
      gradient: "gradient-warning",
      label: "Current Streak",
      value: data.current_streak || 0,
      suffix: "days",
      trend: { value: 2, isPositive: true },
      sparklineData: generateSparklineData(),
    },
  ];

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-fade-in">
        {stats.map((stat, index) => (
          <div
            key={index}
            className={`animate-fade-in-stagger animate-fade-in-stagger-${(index % 5) + 1}`}
          >
            <StatCard {...stat} />
          </div>
        ))}
      </div>

      {/* Productivity Ring + Daily Goal */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
        <div className="bg-white rounded-xl border border-gray-200 p-6 hover-scale flex justify-center">
          <ProductivityRing score={Math.round(data.productivity_score || 0)} />
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6 hover-scale">
          <DailyGoalProgress
            completed={data.completed_today || 0}
            goal={data.daily_goal || 5}
          />
        </div>
      </div>
    </div>
  );
};

export default StatsRow;
