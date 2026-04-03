import { Flame, Zap } from "lucide-react";
import { format, parseISO } from "date-fns";

const StreakCard = ({ data, isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl shadow-sm p-6 border border-orange-100">
        <div className="animate-pulse space-y-3">
          <div className="h-6 bg-gray-200 rounded w-1/2"></div>
          <div className="h-10 bg-gray-200 rounded w-3/4"></div>
        </div>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const { current_streak, best_streak, last_active_date, last_7_days } = data;

  return (
    <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl shadow-sm p-6 border border-orange-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Your Streak</h3>
        <Flame className="w-6 h-6 text-orange-500" />
      </div>

      <div className="space-y-6">
        {/* Current Streak */}
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-1">Current Streak</p>
          <p className="text-4xl font-bold text-orange-600">{current_streak}</p>
          <p className="text-xs text-gray-600 mt-1">
            {current_streak === 1 ? "day" : "days"} in a row
          </p>
        </div>

        {/* Best Streak */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4 border border-orange-200">
            <p className="text-xs text-gray-600 mb-2">Best Streak</p>
            <p className="text-2xl font-bold text-orange-600">{best_streak}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-orange-200">
            <p className="text-xs text-gray-600 mb-2">Last Active</p>
            <p className="text-sm font-semibold text-gray-900">
              {last_active_date
                ? format(parseISO(last_active_date), "MMM dd")
                : "Never"}
            </p>
          </div>
        </div>

        {/* Last 7 Days */}
        {last_7_days && last_7_days.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-gray-900 mb-3">
              Last 7 Days Activity
            </p>
            <div className="grid grid-cols-7 gap-1">
              {last_7_days.map((day, idx) => (
                <div
                  key={idx}
                  className={`aspect-square rounded flex items-center justify-center text-xs font-bold transition-all ${
                    day.active
                      ? "bg-orange-500 text-white shadow-md"
                      : "bg-gray-200 text-gray-600"
                  }`}
                  title={format(parseISO(day.date), "MMM dd")}
                >
                  {day.active ? "✓" : "✕"}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Motivation */}
        <div className="bg-orange-100 rounded-lg p-3 flex items-start gap-2">
          <Zap className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-orange-900">
            {current_streak >= 7
              ? "🎉 Amazing! Keep up this incredible momentum!"
              : current_streak >= 3
                ? "💪 Great progress! Keep the streak going!"
                : current_streak > 0
                  ? "🚀 You're building a habit! Keep going!"
                  : "👉 Complete a task today to start your streak!"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default StreakCard;
