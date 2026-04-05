/**
 * Sparkline Chart Component
 * Minimal inline chart for trending data
 */
import { LineChart, Line, ResponsiveContainer } from "recharts";

const Sparkline = ({ data = [], color = "#6366f1", height = 40 }) => {
  if (!data || data.length === 0) {
    return (
      <div
        style={{ height: `${height}px` }}
        className="bg-gray-100 rounded animate-pulse"
      />
    );
  }

  return (
    <div style={{ width: "100%", height: `${height}px` }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            dot={false}
            strokeWidth={2}
            isAnimationActive={true}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default Sparkline;
