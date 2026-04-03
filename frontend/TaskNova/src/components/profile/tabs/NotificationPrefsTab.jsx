import { useState, useEffect, useCallback } from "react";
import { useUpdateNotificationPrefs } from "../../../hooks/useProfile.js";
import toast from "react-hot-toast";

const Toggle = ({ checked, onChange }) => {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-all duration-200 ${
        checked ? "bg-indigo-600" : "bg-gray-300"
      }`}
    >
      <div
        className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform duration-200 ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
};

const NotificationPrefsTab = ({ user }) => {
  const [prefs, setPrefs] = useState({
    email_due_reminders: true,
    email_daily_digest: false,
    email_weekly_summary: true,
    email_overdue_alerts: true,
    inapp_completion: true,
    inapp_ai_insights: true,
    inapp_streak_milestones: true,
    reminder_hours_before: 24,
    digest_time: "08:00",
  });

  const updateMutation = useUpdateNotificationPrefs();

  // Debounce save
  const savePrefs = useCallback(
    (updatedPrefs) => {
      updateMutation.mutate(updatedPrefs, {
        onSuccess: () => {
          toast.success("Preferences updated!");
        },
        onError: () => {
          toast.error("Failed to save preferences");
        },
      });
    },
    [updateMutation],
  );

  const handleToggle = (key) => {
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    savePrefs({ [key]: !prefs[key] });
  };

  const handleSelectChange = (key, value) => {
    const updated = { ...prefs, [key]: value };
    setPrefs(updated);
    savePrefs({ [key]: value });
  };

  return (
    <div className="space-y-8">
      {/* Email Notifications */}
      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 pb-2 border-b border-gray-100">
          Email Notifications
        </h3>
        <div className="space-y-4">
          {[
            {
              key: "email_due_reminders",
              label: "Task due date reminders",
              desc: "Get notified when tasks are due soon",
            },
            {
              key: "email_daily_digest",
              label: "Daily digest email",
              desc: "Summary of your tasks each day",
            },
            {
              key: "email_weekly_summary",
              label: "Weekly summary report",
              desc: "Comprehensive weekly productivity report",
            },
            {
              key: "email_overdue_alerts",
              label: "Overdue task alerts",
              desc: "Alerts for tasks that are overdue",
            },
          ].map(({ key, label, desc }) => (
            <div
              key={key}
              className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg"
            >
              <div>
                <p className="font-medium text-gray-900">{label}</p>
                <p className="text-sm text-gray-600">{desc}</p>
              </div>
              <Toggle checked={prefs[key]} onChange={() => handleToggle(key)} />
            </div>
          ))}
        </div>
      </div>

      {/* In-App Notifications */}
      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 pb-2 border-b border-gray-100">
          In-App Notifications
        </h3>
        <div className="space-y-4">
          {[
            {
              key: "inapp_completion",
              label: "Task completion celebrations",
              desc: "Celebrate when you complete tasks",
            },
            {
              key: "inapp_ai_insights",
              label: "AI insight alerts",
              desc: "Get notified about AI-generated insights",
            },
            {
              key: "inapp_streak_milestones",
              label: "Streak milestones",
              desc: "Celebrate your productivity streaks",
            },
          ].map(({ key, label, desc }) => (
            <div
              key={key}
              className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg"
            >
              <div>
                <p className="font-medium text-gray-900">{label}</p>
                <p className="text-sm text-gray-600">{desc}</p>
              </div>
              <Toggle checked={prefs[key]} onChange={() => handleToggle(key)} />
            </div>
          ))}
        </div>
      </div>

      {/* Reminder Timing */}
      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 pb-2 border-b border-gray-100">
          Reminder Timing
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Reminder before due date
            </label>
            <select
              value={prefs.reminder_hours_before}
              onChange={(e) =>
                handleSelectChange(
                  "reminder_hours_before",
                  parseInt(e.target.value),
                )
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              <option value={1}>1 hour</option>
              <option value={2}>2 hours</option>
              <option value={24}>1 day</option>
              <option value={48}>2 days</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Digest email time
            </label>
            <input
              type="time"
              value={prefs.digest_time}
              onChange={(e) =>
                handleSelectChange("digest_time", e.target.value)
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationPrefsTab;
