import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const ChartSkeleton = () => (
  <div className="bg-white rounded-xl border border-gray-200 p-6">
    <div className="h-6 bg-gray-200 rounded w-48 mb-6 animate-pulse" />
    <div className="h-80 bg-gray-100 rounded-lg animate-pulse" />
  </div>
);

const PriorityChart = ({ data, isLoading }) => {
  if (isLoading) return <ChartSkeleton />;

  if (!data) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">
          Tasks by Priority
        </h3>
        <div className="h-80 flex items-center justify-center text-gray-500">
          Unable to load data
        </div>
      </div>
    );
  }

  const priorityColors = {
    low: "#10b981", // green
    medium: "#3b82f6", // blue
    high: "#f59e0b", // orange
    urgent: "#ef4444", // red
  };

  const chartData = [
    { name: "Low", count: data.low || 0, fill: priorityColors.low },
    { name: "Medium", count: data.medium || 0, fill: priorityColors.medium },
    { name: "High", count: data.high || 0, fill: priorityColors.high },
    { name: "Urgent", count: data.urgent || 0, fill: priorityColors.urgent },
  ];

  const totalTasks = chartData.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">
        Tasks by Priority
      </h3>

      {totalTasks > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} layout="horizontal">
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              type="number"
              stroke="#9ca3af"
              style={{ fontSize: "12px" }}
            />
            <YAxis
              dataKey="name"
              type="category"
              stroke="#9ca3af"
              style={{ fontSize: "12px" }}
              width={60}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
              }}
              formatter={(value) => value}
            />
            <Bar dataKey="count" isAnimationActive={true}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-80 flex items-center justify-center text-gray-500">
          No tasks to display
        </div>
      )}
    </div>
  );
};

export default PriorityChart;
