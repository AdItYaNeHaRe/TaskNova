import { CheckSquare, CheckCircle, AlertCircle, Flame } from "lucide-react";
import StatsRowSkeleton from "./StatsRowSkeleton";

const StatCard = ({
  icon: Icon,
  iconColor,
  label,
  value,
  suffix = "",
  subtitle = "",
}) => (
  <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between mb-4">
      <div
        className={`w-12 h-12 rounded-lg flex items-center justify-center ${iconColor}`}
      >
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
    <div className="text-3xl font-bold text-gray-900 mb-1">
      {value}
      {suffix && <span className="text-lg text-gray-500 ml-1">{suffix}</span>}
    </div>
    <p className="text-sm text-gray-600 mb-2">{label}</p>
    {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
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

  const stats = [
    {
      icon: CheckSquare,
      iconColor: "bg-indigo-600",
      label: "Total Tasks",
      value: data.total_tasks || 0,
    },
    {
      icon: CheckCircle,
      iconColor: "bg-green-600",
      label: "Completed Today",
      value: data.completed_today || 0,
    },
    {
      icon: AlertCircle,
      iconColor: data.overdue_count > 0 ? "bg-red-600" : "bg-green-600",
      label: "Overdue Tasks",
      value: data.overdue_count || 0,
    },
    {
      icon: Flame,
      iconColor: "bg-orange-600",
      label: "Current Streak",
      value: data.current_streak || 0,
      suffix: "days",
    },
  ];

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      {/* Productivity Ring + Daily Goal */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 flex justify-center">
          <ProductivityRing score={Math.round(data.productivity_score || 0)} />
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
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
