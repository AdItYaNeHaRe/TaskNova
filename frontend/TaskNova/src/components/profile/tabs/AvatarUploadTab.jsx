import { useState } from "react";
import { Upload, Trash2 } from "lucide-react";
import { useUploadAvatar, useRemoveAvatar } from "../../../hooks/useProfile.js";
import { getInitials, getAvatarColor } from "../../../utils/avatarUtils.js";
import toast from "react-hot-toast";

const AvatarUploadTab = ({ user }) => {
  const [preview, setPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const uploadMutation = useUploadAvatar();
  const removeMutation = useRemoveAvatar();

  const initials = getInitials(user.first_name, user.last_name, user.email);
  const avatarColor = getAvatarColor(user.email);

  // Build full URL for avatar if it's a relative path
  const getAvatarUrl = () => {
    if (!user.avatar_url) return null;
    if (user.avatar_url.startsWith("http")) return user.avatar_url;
    // Convert relative path to full URL
    const apiBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
    return `${apiBaseUrl}${user.avatar_url}`;
  };

  const avatarUrl = getAvatarUrl();

  const handleFileSelect = (file) => {
    if (!file) return;

    // Validate file type
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPG, PNG, and WEBP images are allowed");
      return;
    }

    // Validate file size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be smaller than 2MB");
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select an image first");
      return;
    }

    try {
      await uploadMutation.mutateAsync(selectedFile);
      toast.success("Avatar uploaded successfully!");
      setPreview(null);
      setSelectedFile(null);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to upload avatar");
    }
  };

  const handleRemove = async () => {
    try {
      await removeMutation.mutateAsync();
      toast.success("Avatar removed successfully!");
      setPreview(null);
      setSelectedFile(null);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to remove avatar");
    }
  };

  return (
    <div className="space-y-8">
      {/* Current Avatar */}
      <div className="bg-gray-50 rounded-lg p-6 sm:p-8">
        <h3 className="text-base font-semibold text-gray-900 mb-6 flex items-center gap-2">
          <div className="w-1 h-6 bg-indigo-600 rounded" />
          Current Avatar
        </h3>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="flex-shrink-0">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={user.full_name}
                className="w-32 h-32 rounded-full border-4 border-white shadow-lg object-cover"
                onError={(e) => {
                  console.error("Avatar failed to load:", avatarUrl);
                }}
              />
            ) : (
              <div
                className="w-32 h-32 rounded-full border-4 border-white shadow-lg flex items-center justify-center text-4xl font-bold text-white"
                style={{ backgroundColor: avatarColor }}
              >
                {initials}
              </div>
            )}
          </div>
          <div className="flex-1">
            <p className="text-gray-700 font-medium mb-2">
              {avatarUrl
                ? "✓ You have a custom avatar"
                : "You don't have a custom avatar yet"}
            </p>
            <p className="text-sm text-gray-500 mb-4">
              {avatarUrl
                ? "Your profile picture is displayed across the application"
                : "Upload a profile picture to personalize your account"}
            </p>
            {avatarUrl && (
              <button
                onClick={handleRemove}
                disabled={removeMutation.isPending}
                className="inline-flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                <Trash2 size={18} />
                Remove Avatar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Upload Area */}
      <div className="bg-gray-50 rounded-lg p-6 sm:p-8">
        <h3 className="text-base font-semibold text-gray-900 mb-6 flex items-center gap-2">
          <div className="w-1 h-6 bg-indigo-600 rounded" />
          Upload New Avatar
        </h3>

        {/* Preview */}
        {preview && (
          <div className="mb-6">
            <p className="text-sm font-medium text-gray-700 mb-3">Preview</p>
            <img
              src={preview}
              alt="Preview"
              className="w-32 h-32 rounded-full object-cover border-4 border-indigo-200 shadow-md"
            />
          </div>
        )}

        {/* Drag & Drop Zone */}
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="border-3 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-indigo-500 hover:bg-indigo-50 transition-all"
        >
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-900 font-semibold mb-2 text-lg">
            Drag & drop your image
          </p>
          <p className="text-gray-500 mb-4">
            or click the button below to select a file
          </p>
          <p className="text-xs text-gray-500 mb-6">
            Supported: JPG, PNG, WebP • Maximum size: 2MB
          </p>
          <label className="inline-block">
            <span className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 cursor-pointer font-semibold transition-colors inline-block">
              Choose File
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
              className="hidden"
            />
          </label>
        </div>

        <p className="text-xs text-gray-500 mt-3">
          Image will be cropped to a circle
        </p>
      </div>

      {/* Upload Button */}
      {selectedFile && (
        <div className="flex gap-3">
          <button
            onClick={handleUpload}
            disabled={uploadMutation.isPending}
            className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-md hover:shadow-lg"
          >
            {uploadMutation.isPending ? "Uploading..." : "Upload Avatar"}
          </button>
          <button
            onClick={() => {
              setPreview(null);
              setSelectedFile(null);
            }}
            className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-semibold"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
};

export default AvatarUploadTab;
