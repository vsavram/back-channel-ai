// src/components/settings/PrivacySecurityPage.tsx
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useSearchParams } from 'next/navigation';

interface PrivacySettings {
  profileVisibility: "public" | "mentors" | "private";
  showEmail: boolean;
  showPhone: boolean;
  allowDirectMessages: boolean;
  allowBookingNotifications: boolean;
  allowMarketingEmails: boolean;
  allowDataAnalytics: boolean;
  twoFactorEnabled: boolean;
}

interface PasswordChangeData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export function PrivacySecurityPage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const searchParams = useSearchParams();
  const [activeSection, setActiveSection] = useState<"privacy" | "security" | "data">(
    searchParams.get('tab') as "privacy" | "security" | "data" || "privacy"
  );

  const [privacySettings, setPrivacySettings] = useState<PrivacySettings>({
    profileVisibility: "public",
    showEmail: false,
    showPhone: false,
    allowDirectMessages: true,
    allowBookingNotifications: true,
    allowMarketingEmails: false,
    allowDataAnalytics: true,
    twoFactorEnabled: false,
  });

  const [passwordData, setPasswordData] = useState<PasswordChangeData>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [activeSessions, setActiveSessions] = useState([
    {
      id: "current",
      device: "Current Session",
      location: "New York, NY",
      browser: "Chrome on macOS",
      lastActive: new Date(),
      current: true,
    },
    {
      id: "mobile",
      device: "iPhone",
      location: "New York, NY", 
      browser: "Safari on iOS",
      lastActive: new Date(Date.now() - 2 * 60 * 60 * 1000),
      current: false,
    },
  ]);

  useEffect(() => {
    fetchPrivacySettings();
  }, []);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && ['privacy', 'security', 'data'].includes(tab)) {
      setActiveSection(tab as "privacy" | "security" | "data");
    }
  }, [searchParams]);
  
  const fetchPrivacySettings = async () => {
    try {
      const response = await fetch("/api/privacy-settings");
      if (response.ok) {
        const data = await response.json();
        setPrivacySettings(data);
      }
    } catch (error) {
      console.error("Failed to fetch privacy settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePrivacySettings = async () => {
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/privacy-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(privacySettings),
      });

      if (response.ok) {
        setMessage("Privacy settings updated successfully!");
        setTimeout(() => setMessage(""), 3000);
      } else {
        const error = await response.json();
        setMessage(`Error: ${error.error}`);
      }
    } catch (error) {
      setMessage("Failed to update privacy settings");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage("New passwords don't match");
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setMessage("Password must be at least 8 characters long");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      });

      if (response.ok) {
        setMessage("Password updated successfully!");
        setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
        setTimeout(() => setMessage(""), 3000);
      } else {
        const error = await response.json();
        setMessage(`Error: ${error.error}`);
      }
    } catch (error) {
      setMessage("Failed to update password");
    } finally {
      setSaving(false);
    }
  };

  const revokeSession = async (sessionId: string) => {
    try {
      await fetch(`/api/sessions/${sessionId}`, { method: "DELETE" });
      setActiveSessions(sessions => sessions.filter(s => s.id !== sessionId));
      setMessage("Session revoked successfully");
    } catch (error) {
      setMessage("Failed to revoke session");
    }
  };

  const downloadData = async () => {
    try {
      const response = await fetch("/api/data-export");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = "my-data.json";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      setMessage("Data export started");
    } catch (error) {
      setMessage("Failed to export data");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">Privacy & Security</h1>
          <p className="text-gray-600">Manage your privacy preferences and security settings</p>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex px-6">
            {[
              { id: "privacy", label: "Privacy" },
              { id: "security", label: "Security" },
              { id: "data", label: "Data & Sessions" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSection(tab.id as any)}
                className={`py-4 px-6 text-sm font-medium border-b-2 transition-colors ${
                  activeSection === tab.id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Privacy Settings */}
          {activeSection === "privacy" && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h4 className="text-sm font-medium text-blue-900">Privacy Controls</h4>
                    <p className="mt-1 text-sm text-blue-800">
                      Control who can see your information and how you're contacted on the platform.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                {/* Profile Visibility */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Profile Visibility
                  </label>
                  <div className="space-y-3">
                    {[
                      { value: "public", label: "Public", description: "Anyone can find and view your profile" },
                      { value: "mentors", label: "Mentors Only", description: "Only verified mentors can see your profile" },
                      { value: "private", label: "Private", description: "Only you can see your profile" },
                    ].map((option) => (
                      <label key={option.value} className="flex items-start space-x-3 cursor-pointer">
                        <input
                          type="radio"
                          name="profileVisibility"
                          value={option.value}
                          checked={privacySettings.profileVisibility === option.value}
                          onChange={(e) => setPrivacySettings({
                            ...privacySettings,
                            profileVisibility: e.target.value as any
                          })}
                          className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                        />
                        <div>
                          <div className="text-sm font-medium text-gray-900">{option.label}</div>
                          <div className="text-sm text-gray-500">{option.description}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Contact Information */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-3">Contact Information</h3>
                  <div className="space-y-3">
                    <label className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-medium text-gray-700">Show email address</span>
                        <p className="text-sm text-gray-500">Allow others to see your email in your profile</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={privacySettings.showEmail}
                        onChange={(e) => setPrivacySettings({
                          ...privacySettings,
                          showEmail: e.target.checked
                        })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                    </label>

                    <label className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-medium text-gray-700">Show phone number</span>
                        <p className="text-sm text-gray-500">Allow others to see your phone number</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={privacySettings.showPhone}
                        onChange={(e) => setPrivacySettings({
                          ...privacySettings,
                          showPhone: e.target.checked
                        })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                    </label>
                  </div>
                </div>

                {/* Communication Preferences */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-3">Communication Preferences</h3>
                  <div className="space-y-3">
                    <label className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-medium text-gray-700">Allow direct messages</span>
                        <p className="text-sm text-gray-500">Let other users send you direct messages</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={privacySettings.allowDirectMessages}
                        onChange={(e) => setPrivacySettings({
                          ...privacySettings,
                          allowDirectMessages: e.target.checked
                        })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                    </label>

                    <label className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-medium text-gray-700">Booking notifications</span>
                        <p className="text-sm text-gray-500">Receive emails about booking updates</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={privacySettings.allowBookingNotifications}
                        onChange={(e) => setPrivacySettings({
                          ...privacySettings,
                          allowBookingNotifications: e.target.checked
                        })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                    </label>

                    <label className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-medium text-gray-700">Marketing emails</span>
                        <p className="text-sm text-gray-500">Receive updates about new features and tips</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={privacySettings.allowMarketingEmails}
                        onChange={(e) => setPrivacySettings({
                          ...privacySettings,
                          allowMarketingEmails: e.target.checked
                        })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                    </label>

                    <label className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-medium text-gray-700">Analytics and insights</span>
                        <p className="text-sm text-gray-500">Help us improve the platform with usage data</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={privacySettings.allowDataAnalytics}
                        onChange={(e) => setPrivacySettings({
                          ...privacySettings,
                          allowDataAnalytics: e.target.checked
                        })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Security Settings */}
          {activeSection === "security" && (
            <div className="space-y-6">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h4 className="text-sm font-medium text-yellow-900">Security Settings</h4>
                    <p className="mt-1 text-sm text-yellow-800">
                      Keep your account secure with strong passwords and two-factor authentication.
                    </p>
                  </div>
                </div>
              </div>

              {/* Password Change */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Change Password</h3>
                <div className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Current Password
                    </label>
                    <input
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({
                        ...passwordData,
                        currentPassword: e.target.value
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({
                        ...passwordData,
                        newPassword: e.target.value
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({
                        ...passwordData,
                        confirmPassword: e.target.value
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button
                    onClick={handlePasswordChange}
                    disabled={saving}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
                  >
                    {saving ? "Updating..." : "Update Password"}
                  </button>
                </div>
              </div>

              {/* Two-Factor Authentication */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Two-Factor Authentication</h3>
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {privacySettings.twoFactorEnabled ? "Enabled" : "Disabled"}
                    </h4>
                    <p className="text-sm text-gray-500">
                      {privacySettings.twoFactorEnabled 
                        ? "Your account is protected with 2FA"
                        : "Add an extra layer of security to your account"
                      }
                    </p>
                  </div>
                  <button
                    onClick={() => setPrivacySettings({
                      ...privacySettings,
                      twoFactorEnabled: !privacySettings.twoFactorEnabled
                    })}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      privacySettings.twoFactorEnabled
                        ? "bg-red-600 text-white hover:bg-red-700"
                        : "bg-green-600 text-white hover:bg-green-700"
                    }`}
                  >
                    {privacySettings.twoFactorEnabled ? "Disable" : "Enable"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Data & Sessions */}
          {activeSection === "data" && (
            <div className="space-y-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h4 className="text-sm font-medium text-green-900">Data Management</h4>
                    <p className="mt-1 text-sm text-green-800">
                      Download your data or manage active sessions across devices.
                    </p>
                  </div>
                </div>
              </div>

              {/* Active Sessions */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Active Sessions</h3>
                <div className="space-y-3">
                  {activeSessions.map((session) => (
                    <div key={session.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900 flex items-center">
                          {session.device}
                          {session.current && (
                            <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Current
                            </span>
                          )}
                        </h4>
                        <p className="text-sm text-gray-500">{session.browser}</p>
                        <p className="text-sm text-gray-500">
                          {session.location} • Last active {session.lastActive.toLocaleDateString()}
                        </p>
                      </div>
                      {!session.current && (
                        <button
                          onClick={() => revokeSession(session.id)}
                          className="text-red-600 hover:text-red-800 text-sm font-medium"
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Data Export */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Data Export</h3>
                <div className="p-4 border border-gray-200 rounded-lg">
                  <p className="text-sm text-gray-600 mb-4">
                    Download a copy of all your data including profile information, booking history, and messages.
                  </p>
                  <button
                    onClick={downloadData}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Download My Data
                  </button>
                </div>
              </div>

              {/* Account Deletion */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Delete Account</h3>
                <div className="p-4 border border-red-200 rounded-lg bg-red-50">
                  <p className="text-sm text-red-600 mb-4">
                    <strong>Warning:</strong> This action cannot be undone. Your account and all associated data will be permanently deleted.
                  </p>
                  <button className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors">
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Save Button */}
          <div className="border-t border-gray-200 pt-6 mt-8">
            <div className="flex items-center justify-between">
              {message && (
                <div className={`text-sm ${message.includes("Error") ? "text-red-600" : "text-green-600"}`}>
                  {message}
                </div>
              )}
              <div className="ml-auto">
                <button
                  onClick={handleSavePrivacySettings}
                  disabled={saving}
                  className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}