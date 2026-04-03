import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import * as analyticsService from "../../../services/analyticsService";

const ChartSkeleton = () => (
  <div className="bg-white rounded-xl border border-gray-200 p-6">
    <div className="h-6 bg-gray-200 rounded w-40 mb-6 animate-pulse" />
    <div className="h-80 bg-gray-100 rounded-lg animate-pulse" />
  </div>
);

const CompletionTrendChart = () => {
  const [days, setDays] = useState(30);
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["completion-trend", days],
    queryFn: () => analyticsService.getCompletionTrend(days),
    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) return <ChartSkeleton />;

  const timeRanges = [
    { label: "7D", value: 7 },
    { label: "14D", value: 14 },
    { label: "30D", value: 30 },
    { label: "90D", value: 90 },
  ];

  const handleRangeChange = (newDays) => {
    setDays(newDays);
  };

  // Format date for display
  const formattedData = (data || []).map((item) => ({
    ...item,
    displayDate: new Date(item.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
  }));

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Task Completion Trend
        </h3>
        <div className="flex gap-2">
          {timeRanges.map((range) => (
            <button
              key={range.value}
              onClick={() => handleRangeChange(range.value)}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                days === range.value
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {formattedData && formattedData.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={formattedData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="displayDate"
              stroke="#9ca3af"
              style={{ fontSize: "12px" }}
            />
            <YAxis stroke="#9ca3af" style={{ fontSize: "12px" }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
              }}
              formatter={(value) => value || 0}
              labelFormatter={(label) => `Date: ${label}`}
            />
            <Legend wrapperStyle={{ paddingTop: "20px" }} />
            <Line
              type="monotone"
              dataKey="tasks_completed"
              stroke="#6366f1"
              strokeWidth={2}
              dot={false}
              name="Completed"
              isAnimationActive={true}
            />
            <Line
              type="monotone"
              dataKey="tasks_created"
              stroke="#9ca3af"
              strokeWidth={2}
              dot={false}
              name="Created"
              isAnimationActive={true}
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-80 flex items-center justify-center text-gray-500">
          No data available
        </div>
      )}
    </div>
  );
};

export default CompletionTrendChart;
