import { Zap } from "lucide-react";

const WorkloadIndicator = ({ data }) => {
  if (!data) return null;

  const { level = "low", score = 0, tasks_due_in_7_days = 0 } = data;

  const workloadConfig = {
    low: {
      color: "bg-green-100 border-green-300",
      textColor: "text-green-800",
      bgBar: "bg-green-500",
      description: "You have a manageable workload",
    },
    moderate: {
      color: "bg-yellow-100 border-yellow-300",
      textColor: "text-yellow-800",
      bgBar: "bg-yellow-500",
      description: "Your workload is moderate",
    },
    high: {
      color: "bg-orange-100 border-orange-300",
      textColor: "text-orange-800",
      bgBar: "bg-orange-500",
      description: "Your workload is high",
    },
    overloaded: {
      color: "bg-red-100 border-red-300",
      textColor: "text-red-800",
      bgBar: "bg-red-500",
      description: "Your workload is very high",
    },
  };

  const config = workloadConfig[level] || workloadConfig.low;

  return (
    <div className={`rounded-xl border ${config.color} p-6`}>
      <div className="flex items-center gap-3 mb-4">
        <Zap className={`w-5 h-5 ${config.textColor}`} />
        <h3 className={`font-semibold ${config.textColor}`}>Workload Status</h3>
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex justify-between items-center mb-2">
            <p className={`text-sm font-medium ${config.textColor}`}>
              {level.charAt(0).toUpperCase() + level.slice(1)}
            </p>
            <p className={`text-sm font-semibold ${config.textColor}`}>
              {score}/100
            </p>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full ${config.bgBar} transition-all duration-300`}
              style={{ width: `${Math.min(score, 100)}%` }}
            />
          </div>
        </div>

        <p className={`text-xs ${config.textColor}`}>{config.description}</p>
        <p
          className={`text-xs ${config.textColor.replace("text-", "text-opacity-70 text-")}`}
        >
          {tasks_due_in_7_days} task{tasks_due_in_7_days !== 1 ? "s" : ""} due
          in next 7 days
        </p>
      </div>
    </div>
  );
};

export default WorkloadIndicator;
