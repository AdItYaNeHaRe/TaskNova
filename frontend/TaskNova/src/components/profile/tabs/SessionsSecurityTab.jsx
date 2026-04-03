import React, { useState } from "react";
import toast from "react-hot-toast";

const SessionsSecurityTab = ({ user }) => {
  const [sessions, setSessions] = useState([
    {
      id: 1,
      device: "Windows Chrome",
      location: "New York, USA",
      ip: "192.168.1.1",
      lastActive: "Just now",
      isCurrent: true,
    },
    {
      id: 2,
      device: "iPhone Safari",
      location: "New York, USA",
      ip: "10.0.0.5",
      lastActive: "2 hours ago",
    },
    {
      id: 3,
      device: "Android Chrome",
      location: "Los Angeles, USA",
      ip: "10.0.1.10",
      lastActive: "Yesterday",
    },
  ]);

  const handleRevokeSession = (sessionId) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    toast.success("Session revoked");
  };

  const handleRevokeAllOtherSessions = () => {
    setSessions((prev) => prev.filter((s) => s.isCurrent));
    toast.success("All other sessions revoked");
  };

  const handlePasswordChange = () => {
    toast.info("Password change dialog would open here");
  };

  const handleTwoFactorToggle = () => {
    toast.success("Two-factor authentication toggled");
  };

  return (
    <div className="space-y-8">
      {/* Active Sessions */}
      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 pb-2 border-b border-gray-100">
          Active Sessions
        </h3>

        <div className="space-y-3">
          {sessions.map((session) => (
            <div
              key={session.id}
              className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-gray-900">
                      {session.device}
                    </p>
                    {session.isCurrent && (
                      <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                        Current
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{session.location}</p>
                </div>
                {!session.isCurrent && (
                  <button
                    onClick={() => handleRevokeSession(session.id)}
                    className="px-3 py-1 text-sm font-medium text-red-600 hover:bg-red-50 rounded transition-colors"
                  >
                    Revoke
                  </button>
                )}
              </div>
              <div className="flex justify-between items-center text-xs text-gray-500">
                <span>IP: {session.ip}</span>
                <span>Last active: {session.lastActive}</span>
              </div>
            </div>
          ))}
        </div>

        {sessions.length > 1 && (
          <button
            onClick={handleRevokeAllOtherSessions}
            className="mt-4 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 border border-red-200 rounded-lg transition-colors"
          >
            Revoke All Other Sessions
          </button>
        )}
      </div>

      {/* Security Settings */}
      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 pb-2 border-b border-gray-100">
          Security Settings
        </h3>

        <div className="space-y-4">
          {/* Password */}
          <div className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Password</p>
                <p className="text-sm text-gray-600 mt-1">
                  Last changed: 3 months ago
                </p>
              </div>
              <button
                onClick={handlePasswordChange}
                className="px-4 py-2 font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              >
                Change
              </button>
            </div>
          </div>

          {/* Two-Factor Auth */}
          <div className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">
                  Two-Factor Authentication
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  Protect your account with 2FA
                </p>
              </div>
              <button
                onClick={handleTwoFactorToggle}
                className="relative w-11 h-6 rounded-full transition-all duration-200 bg-indigo-600"
              >
                <div className="absolute top-1 right-1 w-4 h-4 bg-white rounded-full" />
              </button>
            </div>
          </div>

          {/* Login Activity */}
          <div className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Login Activity</p>
                <p className="text-sm text-gray-600 mt-1">
                  View your recent login history
                </p>
              </div>
              <button className="px-4 py-2 font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                View Details
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div>
        <h3 className="text-sm font-semibold text-red-600 uppercase tracking-wider mb-4 pb-2 border-b border-red-200">
          Danger Zone
        </h3>

        <div className="p-4 border border-red-200 bg-red-50 rounded-lg">
          <p className="text-sm text-red-700 font-medium mb-3">
            Delete your account permanently
          </p>
          <p className="text-sm text-red-600 mb-4">
            This action cannot be undone. All your data will be permanently
            deleted.
          </p>
          <button className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors">
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default SessionsSecurityTab;
