import {
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const priorityColors = {
  Low: "#3b82f6",
  Medium: "#eab308",
  High: "#f97316",
  Urgent: "#ef4444",
};

const PriorityDistributionChart = ({ data, isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 h-80">
        <div className="animate-pulse h-full bg-gray-200 rounded"></div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 h-80 flex items-center justify-center">
        <p className="text-gray-500 text-center">No priority data available</p>
      </div>
    );
  }

  const chartData = data.map((item) => ({
    name: item.priority,
    value: item.count,
    percentage: item.percentage,
  }));

  const totalTasks = chartData.reduce((sum, item) => sum + item.value, 0);

  const renderCustomLabel = ({ name, percentage }) => {
    if (percentage > 5) {
      return `${percentage}%`;
    }
    return "";
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Priority Distribution
      </h2>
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
            label={renderCustomLabel}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={priorityColors[entry.name]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => [value, "Tasks"]}
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
            }}
          />
          <Legend layout="vertical" align="right" verticalAlign="middle" />
        </PieChart>
      </ResponsiveContainer>
      <div className="mt-4 text-center">
        <p className="text-sm text-gray-600">
          Total:{" "}
          <span className="font-semibold text-gray-900">
            {totalTasks} tasks
          </span>
        </p>
      </div>
    </div>
  );
};

export default PriorityDistributionChart;
