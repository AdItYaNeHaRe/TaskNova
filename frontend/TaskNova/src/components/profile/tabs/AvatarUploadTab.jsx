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
      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 pb-2 border-b border-gray-100">
          Current Avatar
        </h3>
        <div className="flex items-center gap-6">
          <div>
            {user.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={user.full_name}
                className="w-24 h-24 rounded-full border-2 border-gray-200 object-cover"
              />
            ) : (
              <div
                className="w-24 h-24 rounded-full border-2 border-gray-200 flex items-center justify-center text-3xl font-bold text-white"
                style={{ backgroundColor: avatarColor }}
              >
                {initials}
              </div>
            )}
          </div>
          <div>
            <p className="text-sm text-gray-600">
              {user.avatar_url
                ? "You have a custom avatar"
                : "You don't have a custom avatar yet"}
            </p>
            {user.avatar_url && (
              <button
                onClick={handleRemove}
                disabled={removeMutation.isPending}
                className="mt-3 flex items-center gap-2 text-red-600 hover:text-red-700 disabled:opacity-50"
              >
                <Trash2 size={16} />
                Remove Avatar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Upload Area */}
      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 pb-2 border-b border-gray-100">
          Upload New Avatar
        </h3>

        {/* Preview */}
        {preview && (
          <div className="mb-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Preview</p>
            <img
              src={preview}
              alt="Preview"
              className="w-24 h-24 rounded-full object-cover border-2 border-indigo-200"
            />
          </div>
        )}

        {/* Drag & Drop Zone */}
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-indigo-500 transition-colors"
        >
          <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-700 font-medium mb-1">
            Drag & drop image here or click to browse
          </p>
          <p className="text-sm text-gray-500 mb-4">
            JPG, PNG, or WEBP (max 2MB)
          </p>
          <label className="inline-block">
            <span className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 cursor-pointer font-medium transition-colors">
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
            className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {uploadMutation.isPending ? "Uploading..." : "Upload Avatar"}
          </button>
          <button
            onClick={() => {
              setPreview(null);
              setSelectedFile(null);
            }}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
};

export default AvatarUploadTab;
