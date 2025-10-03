// src/components/settings/NotificationPreferencesPage.tsx
"use client";

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { 
  Bell, 
  Mail, 
  MessageCircle, 
  Calendar, 
  Clock, 
  CreditCard,
  Users,
  Heart,
  ArrowLeft,
  Smartphone,
  Volume2,
  VolumeX,
  CheckCircle
} from 'lucide-react';

interface NotificationSetting {
  id: string;
  label: string;
  description: string;
  email: boolean;
  push: boolean;
  sms: boolean;
  category: string;
}

export function NotificationSettingsPage() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'email-notifications');
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [globalSettings, setGlobalSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    doNotDisturb: false,
    quietHours: {
      enabled: true,
      start: '22:00',
      end: '08:00'
    }
  });

  const [notifications, setNotifications] = useState<NotificationSetting[]>([
    // Booking & Session Notifications
    {
      id: 'booking_received',
      label: 'New Booking Request',
      description: 'When someone requests to book a session with you',
      email: true,
      push: true,
      sms: false,
      category: 'bookings'
    },
    {
      id: 'booking_confirmed',
      label: 'Booking Confirmed',
      description: 'When your booking request is accepted',
      email: true,
      push: true,
      sms: true,
      category: 'bookings'
    },
    {
      id: 'session_reminder_24h',
      label: '24-Hour Session Reminder',
      description: 'Reminder sent 24 hours before your session',
      email: true,
      push: true,
      sms: false,
      category: 'reminders'
    },
    {
      id: 'session_reminder_1h',
      label: '1-Hour Session Reminder',
      description: 'Reminder sent 1 hour before your session',
      email: false,
      push: true,
      sms: true,
      category: 'reminders'
    },
    {
      id: 'session_starting',
      label: 'Session Starting Soon',
      description: 'Notification 5 minutes before session starts',
      email: false,
      push: true,
      sms: false,
      category: 'reminders'
    },
    {
      id: 'session_cancelled',
      label: 'Session Cancelled',
      description: 'When a session is cancelled by either party',
      email: true,
      push: true,
      sms: true,
      category: 'bookings'
    },
    {
      id: 'session_rescheduled',
      label: 'Session Rescheduled',
      description: 'When a session time is changed',
      email: true,
      push: true,
      sms: false,
      category: 'bookings'
    },

    // Message Notifications
    {
      id: 'new_message',
      label: 'New Messages',
      description: 'When you receive a message from mentors/mentees',
      email: true,
      push: true,
      sms: false,
      category: 'messages'
    },
    {
      id: 'message_urgent',
      label: 'Urgent Messages',
      description: 'When someone marks a message as urgent',
      email: true,
      push: true,
      sms: true,
      category: 'messages'
    },

    // Payment Notifications
    {
      id: 'payment_received',
      label: 'Payment Received',
      description: 'When you receive payment for a session',
      email: true,
      push: true,
      sms: false,
      category: 'payments'
    },
    {
      id: 'payment_failed',
      label: 'Payment Failed',
      description: 'When a payment fails to process',
      email: true,
      push: true,
      sms: true,
      category: 'payments'
    },
    {
      id: 'payout_processed',
      label: 'Payout Processed',
      description: 'When your earnings are transferred to your account',
      email: true,
      push: false,
      sms: false,
      category: 'payments'
    },

    // Platform Updates
    {
      id: 'profile_views',
      label: 'Profile Views',
      description: 'Weekly summary of profile views and interest',
      email: true,
      push: false,
      sms: false,
      category: 'insights'
    },
    {
      id: 'mentor_matches',
      label: 'New Mentor Matches',
      description: 'When new mentors match your learning goals',
      email: true,
      push: true,
      sms: false,
      category: 'insights'
    },
    {
      id: 'platform_updates',
      label: 'Platform Updates',
      description: 'New features, maintenance, and important announcements',
      email: true,
      push: false,
      sms: false,
      category: 'platform'
    },
    {
      id: 'security_alerts',
      label: 'Security Alerts',
      description: 'Login attempts, password changes, and security issues',
      email: true,
      push: true,
      sms: true,
      category: 'security'
    }
  ]);

  const categories = [
    { id: 'bookings', label: 'Bookings & Sessions', icon: Calendar, color: 'blue' },
    { id: 'reminders', label: 'Session Reminders', icon: Clock, color: 'green' },
    { id: 'messages', label: 'Messages', icon: MessageCircle, color: 'purple' },
    { id: 'payments', label: 'Payments', icon: CreditCard, color: 'yellow' },
    { id: 'insights', label: 'Insights & Matches', icon: Heart, color: 'pink' },
    { id: 'platform', label: 'Platform Updates', icon: Bell, color: 'indigo' },
    { id: 'security', label: 'Security', icon: CheckCircle, color: 'red' }
  ];

  const updateNotification = (id: string, field: 'email' | 'push' | 'sms', value: boolean) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, [field]: value } : notif
      )
    );
  };

  const updateGlobalSetting = (setting: string, value: any) => {
    setGlobalSettings(prev => ({ ...prev, [setting]: value }));
  };

  const getCategoryColor = (categoryId: string) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category?.color || 'gray';
  };

  const toggleCategoryNotifications = (categoryId: string, type: 'email' | 'push' | 'sms', enabled: boolean) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.category === categoryId ? { ...notif, [type]: enabled } : notif
      )
    );
  };

  useEffect(() => {
    fetchNotificationSettings();
  }, []);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && ['email-notifications', 'session-reminders', 'messages'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const fetchNotificationSettings = async () => {
    try {
      const response = await fetch("/api/settings/notifications");
      if (response.ok) {
        const data = await response.json();
        
        setGlobalSettings({
          emailNotifications: data.emailNotifications,
          pushNotifications: data.pushNotifications,
          smsNotifications: data.smsNotifications,
          doNotDisturb: false,
          quietHours: {
            enabled: true,
            start: '22:00',
            end: '08:00'
          }
        });
      }
    } catch (error) {
      console.error("Failed to fetch notification settings:", error);
      setMessage("Failed to load notification settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNotifications = async () => {
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/settings/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(globalSettings)
      });

      if (response.ok) {
        setMessage("Notification settings updated successfully!");
        setTimeout(() => setMessage(""), 3000);
      } else {
        const error = await response.json();
        setMessage(`Error: ${error.error}`);
      }
    } catch (error) {
      setMessage("Failed to update notification settings");
    } finally {
      setSaving(false);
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
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center space-x-3 mb-2">
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Notification Settings</h1>
        </div>
        <p className="text-gray-600">Choose how and when you want to be notified about important events.</p>
      </div>

      {message && (
        <div className={`mb-6 p-4 rounded-md ${message.includes("Error") ? "bg-red-50 text-red-700 border border-red-200" : "bg-green-50 text-green-700 border border-green-200"}`}>
          <div className="flex items-center">
            {message.includes("Error") ? (
              <AlertCircle className="w-4 h-4 mr-2" />
            ) : (
              <CheckCircle className="w-4 h-4 mr-2" />
            )}
            {message}
          </div>
        </div>
      )}

      {/* Global Settings */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Global Preferences</h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Mail className="w-5 h-5 text-gray-400" />
              <div>
                <p className="font-medium text-gray-900">Email Notifications</p>
                <p className="text-sm text-gray-500">Receive notifications via email</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={globalSettings.emailNotifications}
                onChange={(e) => updateGlobalSetting('emailNotifications', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Smartphone className="w-5 h-5 text-gray-400" />
              <div>
                <p className="font-medium text-gray-900">Push Notifications</p>
                <p className="text-sm text-gray-500">Receive notifications on your devices</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={globalSettings.pushNotifications}
                onChange={(e) => updateGlobalSetting('pushNotifications', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <MessageCircle className="w-5 h-5 text-gray-400" />
              <div>
                <p className="font-medium text-gray-900">SMS Notifications</p>
                <p className="text-sm text-gray-500">Receive notifications via text message</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={globalSettings.smsNotifications}
                onChange={(e) => updateGlobalSetting('smsNotifications', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                {globalSettings.doNotDisturb ? <VolumeX className="w-5 h-5 text-gray-400" /> : <Volume2 className="w-5 h-5 text-gray-400" />}
                <div>
                  <p className="font-medium text-gray-900">Quiet Hours</p>
                  <p className="text-sm text-gray-500">Pause non-urgent notifications during these hours</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={globalSettings.quietHours.enabled}
                  onChange={(e) => updateGlobalSetting('quietHours', { ...globalSettings.quietHours, enabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
            
            {globalSettings.quietHours.enabled && (
              <div className="flex items-center space-x-4 ml-8">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">From</label>
                  <input
                    type="time"
                    value={globalSettings.quietHours.start}
                    onChange={(e) => updateGlobalSetting('quietHours', { ...globalSettings.quietHours, start: e.target.value })}
                    className="px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">To</label>
                  <input
                    type="time"
                    value={globalSettings.quietHours.end}
                    onChange={(e) => updateGlobalSetting('quietHours', { ...globalSettings.quietHours, end: e.target.value })}
                    className="px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Notification Categories */}
      <div className="space-y-6">
        {categories.map((category) => {
          const Icon = category.icon;
          const categoryNotifications = notifications.filter(n => n.category === category.id);
          
          return (
            <div key={category.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-5 h-5 text-${category.color}-500`} />
                    <h3 className="text-lg font-medium text-gray-900">{category.label}</h3>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="text-xs text-gray-500">Quick toggle:</div>
                    <button
                      onClick={() => toggleCategoryNotifications(category.id, 'email', true)}
                      className="text-xs text-blue-600 hover:text-blue-800"
                    >
                      All Email
                    </button>
                    <button
                      onClick={() => toggleCategoryNotifications(category.id, 'push', true)}
                      className="text-xs text-blue-600 hover:text-blue-800"
                    >
                      All Push
                    </button>
                    <button
                      onClick={() => toggleCategoryNotifications(category.id, 'email', false)}
                      className="text-xs text-gray-600 hover:text-gray-800"
                    >
                      None
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="divide-y divide-gray-200">
                {categoryNotifications.map((notification) => (
                  <div key={notification.id} className="px-6 py-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900">{notification.label}</p>
                        <p className="text-sm text-gray-500 mt-1">{notification.description}</p>
                      </div>
                      
                      <div className="flex items-center space-x-6 ml-4">
                        <div className="flex flex-col items-center space-y-1">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={notification.email && globalSettings.emailNotifications}
                              disabled={!globalSettings.emailNotifications}
                              onChange={(e) => updateNotification(notification.id, 'email', e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-8 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-3 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600 peer-disabled:opacity-50"></div>
                          </label>
                        </div>
                        
                        <div className="flex flex-col items-center space-y-1">
                          <Smartphone className="w-4 h-4 text-gray-400" />
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={notification.push && globalSettings.pushNotifications}
                              disabled={!globalSettings.pushNotifications}
                              onChange={(e) => updateNotification(notification.id, 'push', e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-8 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-3 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600 peer-disabled:opacity-50"></div>
                          </label>
                        </div>
                        
                        <div className="flex flex-col items-center space-y-1">
                          <MessageCircle className="w-4 h-4 text-gray-400" />
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={notification.sms && globalSettings.smsNotifications}
                              disabled={!globalSettings.smsNotifications}
                              onChange={(e) => updateNotification(notification.id, 'sms', e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-8 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-3 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600 peer-disabled:opacity-50"></div>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Save Button */}
      <div className="mt-6 flex justify-end">
        <button
          onClick={handleSaveNotifications}
          disabled={saving}
          className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}