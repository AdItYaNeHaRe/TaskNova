import { ChevronLeft, ChevronRight } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useState } from "react";
import Button from "../ui/Button";

const DailyReportTable = ({ data, isLoading, onPageChange, currentPage }) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6">
          <div className="animate-pulse space-y-3">
            <div className="h-10 bg-gray-200 rounded w-full"></div>
            <div className="h-10 bg-gray-100 rounded w-full"></div>
            <div className="h-10 bg-gray-100 rounded w-full"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!data || !data.results || data.results.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <p className="text-center text-gray-500">No daily reports available</p>
      </div>
    );
  }

  const hasNextPage = data.next;
  const hasPrevPage = data.previous;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wide">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wide">
                Tasks Done
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wide">
                Tasks Created
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wide">
                Completion Rate
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wide">
                Avg Time (min)
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {data.results.map((report, idx) => {
              const completionRate =
                report.tasks_created > 0
                  ? (
                      (report.tasks_completed / report.tasks_created) *
                      100
                    ).toFixed(1)
                  : 0;

              const getRateColor = (rate) => {
                if (rate >= 80) return "bg-green-100 text-green-800";
                if (rate >= 60) return "bg-blue-100 text-blue-800";
                if (rate >= 40) return "bg-yellow-100 text-yellow-800";
                return "bg-red-100 text-red-800";
              };

              return (
                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {format(parseISO(report.date), "MMM dd, yyyy")}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    <span className="font-semibold text-green-600">
                      {report.tasks_completed}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {report.tasks_created}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getRateColor(completionRate)}`}
                    >
                      {completionRate}%
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {report.avg_completion_time_minutes?.toFixed(1) || "0"} min
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Showing <span className="font-semibold">{data.results.length}</span>{" "}
          reports (Page <span className="font-semibold">{currentPage}</span>)
        </p>
        <div className="flex gap-2">
          <Button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={!hasPrevPage}
            variant="secondary"
            size="sm"
            className="flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>
          <Button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={!hasNextPage}
            variant="secondary"
            size="sm"
            className="flex items-center gap-1"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DailyReportTable;
