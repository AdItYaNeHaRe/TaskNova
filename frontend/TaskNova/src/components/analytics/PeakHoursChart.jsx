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

const PeakHoursChart = ({ data, isLoading }) => {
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
        <p className="text-gray-500 text-center">
          No peak hours data available
        </p>
      </div>
    );
  }

  // Find peak hour
  const maxCount = Math.max(...data.map((item) => item.count));
  const peakHour = data.find((item) => item.count === maxCount);

  const getBarColor = (count) => {
    if (count === 0) return "#e5e7eb";
    if (count === maxCount) return "#6366f1";
    return "#818cf8";
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 mb-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Peak Productive Hours
      </h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="label"
            stroke="#6b7280"
            style={{ fontSize: "11px" }}
            tick={{ fill: "#6b7280" }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis
            stroke="#6b7280"
            style={{ fontSize: "12px" }}
            tick={{ fill: "#6b7280" }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
            }}
            formatter={(value) => [value, "Tasks Completed"]}
            labelFormatter={(label) => `Hour: ${label}`}
          />
          <Bar dataKey="count" fill="#6366f1" radius={[8, 8, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getBarColor(entry.count)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      {peakHour && peakHour.count > 0 && (
        <div className="mt-4 bg-indigo-50 border border-indigo-100 rounded-lg p-3">
          <p className="text-sm text-indigo-900">
            ⏰ <span className="font-semibold">Peak hour:</span>{" "}
            {peakHour.label} with{" "}
            <span className="font-semibold">{peakHour.count}</span> tasks
            completed
          </p>
        </div>
      )}
    </div>
  );
};

export default PeakHoursChart;
