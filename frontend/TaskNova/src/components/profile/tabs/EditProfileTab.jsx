import { useState, useEffect } from "react";
import { useUpdateProfile } from "../../../hooks/useProfile.js";
import toast from "react-hot-toast";

const TIMEZONES = [
  "UTC",
  "US/Eastern",
  "US/Central",
  "US/Mountain",
  "US/Pacific",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Bangkok",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
  "Australia/Melbourne",
];

const EditProfileTab = ({ user, onSuccess }) => {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    bio: "",
    timezone: "UTC",
    daily_goal: 5,
    work_start_time: "",
    work_end_time: "",
  });
  const [hasChanges, setHasChanges] = useState(false);

  const updateMutation = useUpdateProfile();

  // Initialize form with user data
  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        bio: user.bio || "",
        timezone: user.timezone || "UTC",
        daily_goal: user.daily_goal || 5,
        work_start_time: user.work_start_time || "",
        work_end_time: user.work_end_time || "",
      });
    }
  }, [user]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateMutation.mutateAsync(formData);
      toast.success("Profile updated successfully!");
      setHasChanges(false);
      onSuccess?.();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to update profile");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Unsaved changes indicator */}
      {hasChanges && (
        <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="w-2 h-2 bg-yellow-500 rounded-full" />
          <span className="text-sm text-yellow-700 font-medium">
            Unsaved changes
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* First Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            First Name
          </label>
          <input
            type="text"
            value={formData.first_name}
            onChange={(e) => handleChange("first_name", e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="John"
          />
        </div>

        {/* Last Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Last Name
          </label>
          <input
            type="text"
            value={formData.last_name}
            onChange={(e) => handleChange("last_name", e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Doe"
          />
        </div>
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Email
        </label>
        <input
          type="email"
          value={user?.email || ""}
          disabled
          className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
        />
        <p className="text-xs text-gray-500 mt-1">
          Email cannot be changed. Contact support if needed.
        </p>
      </div>

      {/* Timezone */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Timezone
        </label>
        <select
          value={formData.timezone}
          onChange={(e) => handleChange("timezone", e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
        >
          {TIMEZONES.map((tz) => (
            <option key={tz} value={tz}>
              {tz}
            </option>
          ))}
        </select>
      </div>

      {/* Daily Goal */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Daily Goal (tasks)
        </label>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() =>
              handleChange("daily_goal", Math.max(1, formData.daily_goal - 1))
            }
            className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            −
          </button>
          <input
            type="number"
            min="1"
            max="20"
            value={formData.daily_goal}
            onChange={(e) =>
              handleChange("daily_goal", parseInt(e.target.value))
            }
            className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="button"
            onClick={() =>
              handleChange("daily_goal", Math.min(20, formData.daily_goal + 1))
            }
            className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            +
          </button>
          <span className="text-sm text-gray-600">(1-20 tasks)</span>
        </div>
      </div>

      {/* Bio */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Bio (optional)
        </label>
        <textarea
          value={formData.bio}
          onChange={(e) => handleChange("bio", e.target.value.slice(0, 300))}
          maxLength="300"
          rows="4"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          placeholder="Tell us about yourself..."
        />
        <p className="text-xs text-gray-500 mt-1">
          {formData.bio.length}/300 characters
        </p>
      </div>

      {/* Work Hours */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Work Start Time
          </label>
          <input
            type="time"
            value={formData.work_start_time}
            onChange={(e) => handleChange("work_start_time", e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Work End Time
          </label>
          <input
            type="time"
            value={formData.work_end_time}
            onChange={(e) => handleChange("work_end_time", e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Save Button */}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={updateMutation.isPending || !hasChanges}
          className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
        >
          {updateMutation.isPending ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default EditProfileTab;
