import { Download, Brain } from "lucide-react";
import Button from "../ui/Button";
import { downloadReportAsCSV } from "../../services/analyticsService";
import toast from "react-hot-toast";
import { useState } from "react";

const AnalyticsHeader = ({ period, onPeriodChange }) => {
  const [isExporting, setIsExporting] = useState(false);

  const periods = [
    { value: 7, label: "7D" },
    { value: 14, label: "14D" },
    { value: 30, label: "30D" },
    { value: 90, label: "90D" },
  ];

  const handleExport = async () => {
    try {
      setIsExporting(true);
      await downloadReportAsCSV(period);
      toast.success("Report downloaded successfully!");
    } catch (error) {
      toast.error("Failed to export report");
      console.error(error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Brain className="w-8 h-8 text-indigo-600" />
          <h1 className="text-3xl font-bold text-gray-900">
            Analytics & Reports
          </h1>
        </div>
        <Button
          onClick={handleExport}
          disabled={isExporting}
          variant="secondary"
          className="flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          {isExporting ? "Exporting..." : "Export CSV"}
        </Button>
      </div>

      {/* Period tabs */}
      <div className="flex gap-2">
        {periods.map((p) => (
          <button
            key={p.value}
            onClick={() => onPeriodChange(p.value)}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              period === p.value
                ? "bg-indigo-600 text-white shadow-lg"
                : "bg-white text-gray-700 border border-gray-200 hover:border-indigo-300"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default AnalyticsHeader;
