import { useState } from "react";
import { exportService } from "../services/exportService";

export const useExport = () => {
  const [status, setStatus] = useState(null);
  const [filename, setFilename] = useState("");

  const downloadFile = async (blob, name) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const exportTasks = async (options) => {
    const {
      format = "csv",
      period = null,
      dateFrom = null,
      dateTo = null,
      status: taskStatus = "",
      priority = "",
      category = "",
      fields = [],
    } = options;

    try {
      setStatus("preparing");
      const blob = await exportService.exportTasks({
        format,
        period,
        dateFrom,
        dateTo,
        taskStatus,
        priority,
        category,
        fields,
      });
      const name = `tasks_export_${new Date().toISOString().split("T")[0]}.${format}`;
      setFilename(name);
      setStatus("downloading");
      await downloadFile(blob, name);
      setStatus("success");
      setTimeout(() => setStatus(null), 3000);
    } catch (err) {
      console.error("Export failed:", err);
      setStatus("error");
    }
  };

  const exportAnalytics = async (options) => {
    const {
      format = "csv",
      period = 30,
      dateFrom = null,
      dateTo = null,
    } = options;
    try {
      setStatus("preparing");
      const blob = await exportService.exportAnalytics({
        format,
        period,
        dateFrom,
        dateTo,
      });
      const name = `analytics_report_${new Date().toISOString().split("T")[0]}.${format}`;
      setFilename(name);
      setStatus("downloading");
      await downloadFile(blob, name);
      setStatus("success");
      setTimeout(() => setStatus(null), 3000);
    } catch (err) {
      console.error("Export failed:", err);
      setStatus("error");
    }
  };

  const exportSingleTask = async (taskId, format = "pdf") => {
    try {
      setStatus("preparing");
      const blob = await exportService.exportSingleTask(taskId, format);
      const name = `task_${taskId}_export.${format}`;
      setFilename(name);
      setStatus("downloading");
      await downloadFile(blob, name);
      setStatus("success");
      setTimeout(() => setStatus(null), 3000);
    } catch (err) {
      console.error("Export failed:", err);
      setStatus("error");
    }
  };

  return {
    status,
    filename,
    exportTasks,
    exportAnalytics,
    exportSingleTask,
    isExporting: status === "preparing" || status === "downloading",
  };
};

export default useExport;
