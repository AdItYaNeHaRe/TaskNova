import {
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import EmptyState from "../../../components/ui/EmptyState";
import { Tag } from "lucide-react";

const ChartSkeleton = () => (
  <div className="bg-white rounded-xl border border-gray-200 p-6">
    <div className="h-6 bg-gray-200 rounded w-48 mb-6 animate-pulse" />
    <div className="h-80 bg-gray-100 rounded-lg animate-pulse" />
  </div>
);

const CategoryBreakdownChart = ({ data, isLoading }) => {
  if (isLoading) return <ChartSkeleton />;

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">
          Tasks by Category
        </h3>
        <div className="h-80 flex items-center justify-center">
          <EmptyState
            icon={Tag}
            title="No categories yet"
            description="Create your first category to get started"
          />
        </div>
      </div>
    );
  }

  const chartData = data.map((item) => ({
    name: item.category_name,
    value: item.task_count,
    completionRate: item.completion_rate,
    color: item.color,
  }));

  const totalTasks = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">
        Tasks by Category
      </h3>

      {chartData.length > 0 ? (
        <div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
                label={false}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => value}
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          {/* Custom Legend */}
          <div className="mt-6 space-y-2 max-h-40 overflow-y-auto">
            {chartData.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-gray-700 font-medium">{item.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">{item.value} tasks</span>
                  <span className="text-gray-500 text-xs">
                    ({Math.round(item.completionRate)}%)
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Center Label */}
          <div className="text-center mt-4">
            <p className="text-xs text-gray-600">Total Tasks</p>
            <p className="text-2xl font-bold text-gray-900">{totalTasks}</p>
          </div>
        </div>
      ) : (
        <div className="h-80 flex items-center justify-center text-gray-500">
          No data available
        </div>
      )}
    </div>
  );
};

export default CategoryBreakdownChart;
