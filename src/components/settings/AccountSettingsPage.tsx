// src/components/settings/AccountSettingsPage.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { 
  User, 
  Mail, 
  Phone, 
  Lock, 
  ArrowLeft, 
  Eye, 
  EyeOff,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Plus,
  Trash2
} from 'lucide-react';

interface AccountSettingsPageProps {
  user?: {
    id: string;
    email: string;
    name?: string | null;
  };
}

export default function AccountSettingsPage({ user }: AccountSettingsPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'personal');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  
  const [loading, setLoading] = useState(true);
  
  // Separate saving states for each tab
  const [savingPersonal, setSavingPersonal] = useState(false);
  const [savingPhone, setSavingPhone] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  
  // Separate messages for each tab
  const [personalMessage, setPersonalMessage] = useState("");
  const [phoneMessage, setPhoneMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  
  // Delete account states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");

  const [personalInfo, setPersonalInfo] = useState({
    firstName: '',
    lastName: '',
    bio: '',
    timezone: 'America/New_York',
  });

  const [emails, setEmails] = useState([
    { 
      id: '1', 
      email: user?.email || 'john@example.com', 
      isPrimary: true, 
      isVerified: true 
    },
  ]);

  const [phoneInfo, setPhoneInfo] = useState({
    phoneNumber: '',
    isVerified: false
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const tabs = [
    { id: 'personal', label: 'Personal Info', icon: User },
    { id: 'emails', label: 'Email Addresses', icon: Mail },
    { id: 'phone', label: 'Phone Number', icon: Phone },
    { id: 'password', label: 'Change Password', icon: Lock },
  ];

  useEffect(() => {
    fetchAccountData();
  }, []);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && ['personal', 'emails', 'phone', 'password'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);
  
  const fetchAccountData = async () => {
    try {
      const response = await fetch("/api/profile");
      if (response.ok) {
        const data = await response.json();
        
        setPersonalInfo({
          firstName: data.profile?.firstName || '',
          lastName: data.profile?.lastName || '',
          bio: data.profile?.bio || '',
          timezone: 'America/New_York',
        });

        setPhoneInfo({
          phoneNumber: data.profile?.phoneNumber || '',
          isVerified: !!data.profile?.phoneNumber,
        });

        if (data.email || user?.email) {
          setEmails([
            {
              id: '1',
              email: data.email || user?.email || 'user@example.com',
              isPrimary: true,
              isVerified: true
            }
          ]);
        }
      }
    } catch (error) {
      console.error("Failed to fetch account data:", error);
      setPersonalMessage("Failed to load account data");
    } finally {
      setLoading(false);
    }
  };

  // Separate save handlers for each tab
  const handleSavePersonal = async () => {
    setSavingPersonal(true);
    setPersonalMessage("");

    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: personalInfo.firstName,
          lastName: personalInfo.lastName,
          bio: personalInfo.bio,
        })
      });

      if (response.ok) {
        setPersonalMessage("Personal information updated successfully!");
        setTimeout(() => setPersonalMessage(""), 3000);
      } else {
        const error = await response.json();
        setPersonalMessage(`Error: ${error.error}`);
      }
    } catch (error) {
      setPersonalMessage("Failed to update personal information");
    } finally {
      setSavingPersonal(false);
    }
  };

  const handleSavePhone = async () => {
    setSavingPhone(true);
    setPhoneMessage("");

    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneNumber: phoneInfo.phoneNumber,
        })
      });

      if (response.ok) {
        setPhoneMessage("Phone number updated successfully!");
        setTimeout(() => setPhoneMessage(""), 3000);
      } else {
        const error = await response.json();
        setPhoneMessage(`Error: ${error.error}`);
      }
    } catch (error) {
      setPhoneMessage("Failed to update phone number");
    } finally {
      setSavingPhone(false);
    }
  };

  const handleSavePassword = async () => {
    setSavingPassword(true);
    setPasswordMessage("");

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMessage("New passwords don't match");
      setSavingPassword(false);
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setPasswordMessage("New password must be at least 8 characters long");
      setSavingPassword(false);
      return;
    }

    try {
      const response = await fetch("/api/account/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        })
      });

      if (response.ok) {
        setPasswordMessage("Password updated successfully!");
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setTimeout(() => setPasswordMessage(""), 3000);
      } else {
        const error = await response.json();
        setPasswordMessage(`Error: ${error.error}`);
      }
    } catch (error) {
      setPasswordMessage("Failed to update password");
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmation !== 'DELETE') {
      return;
    }

    try {
      const response = await fetch('/api/account/delete', {
        method: 'DELETE',
      });

      if (response.ok) {
        await signOut({ redirect: false });
        window.location.href = '/';
      }
    } catch (error) {
      console.error('Failed to delete account:', error);
    }
  };

  const resetPersonalForm = () => {
    fetchAccountData();
    setPersonalMessage("");
  };

  const resetPhoneForm = () => {
    fetchAccountData();
    setPhoneMessage("");
  };

  const resetPasswordForm = () => {
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setPasswordMessage("");
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center space-x-3 mb-2">
          <button 
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Account Settings</h1>
        </div>
        <p className="text-gray-600">Manage your personal information and account security.</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Personal Info Tab */}
      {activeTab === 'personal' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h2>
          
          {personalMessage && (
            <div className={`mb-4 p-3 rounded-md ${personalMessage.includes("Error") ? "bg-red-50 text-red-700 border border-red-200" : "bg-green-50 text-green-700 border border-green-200"}`}>
              <div className="flex items-center">
                {personalMessage.includes("Error") ? (
                  <AlertCircle className="w-4 h-4 mr-2" />
                ) : (
                  <CheckCircle className="w-4 h-4 mr-2" />
                )}
                {personalMessage}
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                <input
                  type="text"
                  value={personalInfo.firstName}
                  onChange={(e) => setPersonalInfo({...personalInfo, firstName: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                <input
                  type="text"
                  value={personalInfo.lastName}
                  onChange={(e) => setPersonalInfo({...personalInfo, lastName: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
              <textarea
                rows={4}
                value={personalInfo.bio}
                onChange={(e) => setPersonalInfo({...personalInfo, bio: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Tell others about yourself..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Timezone</label>
              <select
                value={personalInfo.timezone}
                onChange={(e) => setPersonalInfo({...personalInfo, timezone: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="America/New_York">Eastern Time (UTC-5)</option>
                <option value="America/Chicago">Central Time (UTC-6)</option>
                <option value="America/Denver">Mountain Time (UTC-7)</option>
                <option value="America/Los_Angeles">Pacific Time (UTC-8)</option>
                <option value="Europe/London">London (UTC+0)</option>
                <option value="Europe/Paris">Paris (UTC+1)</option>
              </select>
            </div>
          </div>

          {/* Save Button for Personal Info */}
          <div className="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              onClick={resetPersonalForm}
            >
              Cancel
            </button>
            <button
              onClick={handleSavePersonal}
              disabled={savingPersonal}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {savingPersonal ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      )}

      {/* Email Addresses Tab */}
      {activeTab === 'emails' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Email Addresses</h2>
          
          <div className="space-y-4">
            {emails.map((email) => (
              <div key={email.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div>
                    <p className="font-medium text-gray-900">{email.email}</p>
                    <div className="flex items-center space-x-2">
                      {email.isPrimary && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Primary
                        </span>
                      )}
                      <div className="flex items-center space-x-1">
                        {email.isVerified ? (
                          <>
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span className="text-sm text-green-600">Verified</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-4 h-4 text-yellow-500" />
                            <span className="text-sm text-yellow-600">Unverified</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {!email.isPrimary && (
                    <button className="text-sm text-blue-600 hover:text-blue-800">
                      Set as primary
                    </button>
                  )}
                  {!email.isPrimary && (
                    <button className="p-2 text-gray-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Add Email Button */}
          <div className="mt-4">
            <button className="flex items-center text-blue-600 hover:text-blue-800">
              <Plus className="w-4 h-4 mr-1" />
              Add Email Address
            </button>
          </div>

          <div className="mt-6 text-sm text-gray-500">
            <p>Your primary email address is used for account notifications and login.</p>
          </div>
        </div>
      )}

      {/* Phone Number Tab */}
      {activeTab === 'phone' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Phone Number</h2>
          
          {phoneMessage && (
            <div className={`mb-4 p-3 rounded-md ${phoneMessage.includes("Error") ? "bg-red-50 text-red-700 border border-red-200" : "bg-green-50 text-green-700 border border-green-200"}`}>
              <div className="flex items-center">
                {phoneMessage.includes("Error") ? (
                  <AlertCircle className="w-4 h-4 mr-2" />
                ) : (
                  <CheckCircle className="w-4 h-4 mr-2" />
                )}
                {phoneMessage}
              </div>
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <div className="flex items-center space-x-3">
              <input
                type="tel"
                value={phoneInfo.phoneNumber}
                onChange={(e) => setPhoneInfo({...phoneInfo, phoneNumber: e.target.value})}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="+1 (555) 123-4567"
              />
              <div className="flex items-center space-x-1">
                {phoneInfo.isVerified ? (
                  <>
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm text-green-600">Verified</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-5 h-5 text-yellow-500" />
                    <span className="text-sm text-yellow-600">Unverified</span>
                  </>
                )}
              </div>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              Your phone number can be used for account recovery and security notifications.
            </p>
          </div>

          {/* Save Button for Phone */}
          <div className="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              onClick={resetPhoneForm}
            >
              Cancel
            </button>
            <button
              onClick={handleSavePhone}
              disabled={savingPhone}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {savingPhone ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      )}

      {/* Change Password Tab */}
      {activeTab === 'password' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Change Password</h2>
          
          {passwordMessage && (
            <div className={`mb-4 p-3 rounded-md ${passwordMessage.includes("Error") ? "bg-red-50 text-red-700 border border-red-200" : "bg-green-50 text-green-700 border border-green-200"}`}>
              <div className="flex items-center">
                {passwordMessage.includes("Error") ? (
                  <AlertCircle className="w-4 h-4 mr-2" />
                ) : (
                  <CheckCircle className="w-4 h-4 mr-2" />
                )}
                {passwordMessage}
              </div>
            </div>
          )}
          
          <div className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? "text" : "password"}
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                  className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showCurrentPassword ? <EyeOff className="w-5 h-5 text-gray-400" /> : <Eye className="w-5 h-5 text-gray-400" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
              <div className="relative">
                <input
                  type={showNewPassword ? "text" : "password"}
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                  className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showNewPassword ? <EyeOff className="w-5 h-5 text-gray-400" /> : <Eye className="w-5 h-5 text-gray-400" />}
                </button>
              </div>
              <p className="mt-1 text-sm text-gray-500">Must be at least 8 characters long</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Save Button for Password */}
          <div className="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              onClick={resetPasswordForm}
            >
              Cancel
            </button>
            <button
              onClick={handleSavePassword}
              disabled={savingPassword || !passwordForm.currentPassword || !passwordForm.newPassword}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {savingPassword ? "Updating..." : "Update Password"}
            </button>
          </div>
        </div>
      )}

      {/* Danger Zone - Delete Account (Always visible, outside of tabs) */}
      <div className="bg-white border border-red-200 rounded-lg p-6 mt-8">
        <div className="flex items-center mb-4">
          <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
          <h2 className="text-lg font-semibold text-red-900">Danger Zone</h2>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <h3 className="font-medium text-red-900 mb-2">Delete Account</h3>
          <p className="text-sm text-red-800 mb-3">
            Once you delete your account, there is no going back. This action will permanently delete your account,
            all your data, booking history, and remove your access to the platform.
          </p>
          <ul className="text-sm text-red-800 list-disc list-inside space-y-1">
            <li>All your personal information will be permanently deleted</li>
            <li>Your booking history and session records will be removed</li>
            <li>Any active bookings will be cancelled</li>
            <li>This action cannot be undone</li>
          </ul>
        </div>

        <button
          onClick={() => setShowDeleteModal(true)}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center"
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Delete Account
        </button>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <div className="flex items-center mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">Confirm Account Deletion</h3>
            </div>
            
            <p className="text-gray-600 mb-4">
              This action is irreversible. All your data will be permanently deleted.
            </p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type <span className="font-mono bg-gray-100 px-1 rounded">DELETE</span> to confirm:
              </label>
              <input
                type="text"
                value={deleteConfirmation}
                onChange={(e) => setDeleteConfirmation(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Type DELETE here"
              />
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteConfirmation("");
                }}
                className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleteConfirmation !== 'DELETE'}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}