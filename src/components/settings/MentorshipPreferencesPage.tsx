// src/components/settings/MentorshipPreferencesPage.tsx
"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Calendar, 
  Settings, 
  Heart, 
  Video, 
  ArrowLeft, 
  Plus, 
  CheckCircle, 
  Globe,
  AlertCircle,
  Clock,
  Loader2,
  ExternalLink,
  RefreshCw
} from 'lucide-react';

interface CalendarIntegration {
  provider: 'google' | 'outlook';
  email: string;
  connected: boolean;
}

interface AvailabilitySlot {
  start: string;
  end: string;
  available: boolean;
}

export default function MentorshipPreferencesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'availability');
  const [userRole] = useState('MENTOR'); // This would come from your auth context

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  
  const [mentorSettings, setMentorSettings] = useState({
    acceptingBookings: true,
    minimumNotice: 24,
    maxSessionsPerDay: 3,
    defaultSessionDuration: 60,
    autoAcceptBookings: false,
    allowRescheduling: true,
    allowCancellation: true,
  });

  const [menteeSettings, setMenteeSettings] = useState({
    careerGoals: ['Software Engineering', 'Leadership'],
    experienceLevel: 'mid',
    preferredSessionLength: 60,
    mentorshipBudget: 500,
    industryPreferences: ['Technology', 'Startups'],
  });

  // Updated calendar integrations to use proper type
  const [calendarIntegrations, setCalendarIntegrations] = useState<CalendarIntegration[]>([]);

  const [sessionPreferences, setSessionPreferences] = useState({
    defaultVideoQuality: 'hd',
    autoJoinMeeting: true,
    enableRecording: false,
    allowScreenSharing: true,
  });

  // New calendar integration state
  const [connecting, setConnecting] = useState<string | null>(null);
  const [availabilitySlots, setAvailabilitySlots] = useState<AvailabilitySlot[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [loadingAvailability, setLoadingAvailability] = useState(false);

  const tabs = [
    ...(userRole === 'MENTOR' ? [
      { id: 'availability', label: 'Availability Settings', icon: Calendar },
      { id: 'booking-rules', label: 'Booking Rules', icon: Settings }
    ] : [
      { id: 'matching', label: 'Matching Preferences', icon: Heart },
    ]),
    { id: 'calendar', label: 'Calendar Integration', icon: Globe },
    { id: 'session-prefs', label: 'Session Preferences', icon: Video }
  ];

  const updateMentorSetting = (setting: string, value: any) => {
    setMentorSettings(prev => ({ ...prev, [setting]: value }));
  };

  const updateMenteeSetting = (setting: string, value: any) => {
    setMenteeSettings(prev => ({ ...prev, [setting]: value }));
  };

  const updateSessionPreference = (setting: string, value: any) => {
    setSessionPreferences(prev => ({ ...prev, [setting]: value }));
  };

  // Calendar integration functions
  const fetchCalendarIntegrations = async () => {
    try {
      const response = await fetch('/api/calendar/integrations');
      const data = await response.json();
      
      if (data.success) {
        setCalendarIntegrations(data.integrations);
      }
    } catch (error) {
      console.error('Error fetching calendar integrations:', error);
    }
  };

  const connectGoogleCalendar = () => {
    if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
      setMessage('Google Calendar integration not configured');
      return;
    }

    setConnecting('google');
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    const redirectUri = `${window.location.origin}/api/auth/google/callback`;
    const scope = 'https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/userinfo.email';
    
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${clientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `scope=${encodeURIComponent(scope)}&` +
      `response_type=code&` +
      `access_type=offline&` +
      `prompt=consent`;

    window.location.href = authUrl;
  };

  const connectOutlookCalendar = () => {
    if (!process.env.NEXT_PUBLIC_MICROSOFT_CLIENT_ID) {
      setMessage('Outlook Calendar integration not configured');
      return;
    }

    setConnecting('outlook');
    const clientId = process.env.NEXT_PUBLIC_MICROSOFT_CLIENT_ID;
    const redirectUri = `${window.location.origin}/api/auth/microsoft/callback`;
    const scope = 'https://graph.microsoft.com/calendars.read https://graph.microsoft.com/user.read';
    
    const authUrl = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?` +
      `client_id=${clientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `scope=${encodeURIComponent(scope)}&` +
      `response_type=code&` +
      `response_mode=query`;

    window.location.href = authUrl;
  };

  const disconnectCalendar = async (provider: string) => {
    try {
      const response = await fetch('/api/calendar/disconnect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider }),
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage(`${provider.charAt(0).toUpperCase() + provider.slice(1)} Calendar disconnected successfully`);
        fetchCalendarIntegrations();
      } else {
        setMessage('Error disconnecting calendar');
      }
    } catch (error) {
      console.error('Error disconnecting calendar:', error);
      setMessage('Error disconnecting calendar');
    }
  };

  const fetchAvailability = async (date: Date) => {
    setLoadingAvailability(true);
    try {
      const response = await fetch(
        `/api/calendar/availability?date=${date.toISOString()}&duration=30`
      );
      const data = await response.json();
      
      if (data.success) {
        setAvailabilitySlots(data.slots);
      }
    } catch (error) {
      console.error('Error fetching availability:', error);
    } finally {
      setLoadingAvailability(false);
    }
  };

  const handleOAuthCallback = async () => {
    const code = searchParams.get('code');
    const provider = searchParams.get('provider');
    const error = searchParams.get('error');

    if (error) {
      setMessage(`Error connecting calendar: ${decodeURIComponent(error)}`);
      setConnecting(null);
      return;
    }

    if (code && provider) {
      try {
        const response = await fetch(`/api/calendar/connect/${provider}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code }),
        });

        const data = await response.json();
        
        if (data.success) {
          setMessage(`${provider.charAt(0).toUpperCase() + provider.slice(1)} Calendar connected successfully!`);
          fetchCalendarIntegrations();
          window.history.replaceState({}, '', '/settings/mentorship?tab=calendar');
        } else {
          setMessage(`Error connecting ${provider} Calendar: ${data.details || 'Unknown error'}`);
        }
      } catch (error) {
        console.error('OAuth callback error:', error);
        setMessage('Error processing calendar connection');
      }
      
      setConnecting(null);
    }
  };

  const getCalendarIntegration = (provider: 'google' | 'outlook') => {
    return calendarIntegrations.find(integration => integration.provider === provider);
  };

  useEffect(() => {
    const tab = searchParams.get('tab');
    const validTabs = userRole === 'MENTOR' 
      ? ['availability', 'booking-rules', 'calendar', 'session-prefs']
      : ['matching', 'calendar', 'session-prefs'];
    if (tab && validTabs.includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams, userRole]);
  
  const fetchMentorshipPreferences = async () => {
    try {
      const response = await fetch("/api/settings/mentorship");
      if (response.ok) {
        const data = await response.json();
        
        if (data.mentorshipPreferences) {
          setMentorSettings({
            acceptingBookings: data.mentorshipPreferences.autoAcceptBookings || true,
            minimumNotice: data.mentorshipPreferences.requireAdvanceNotice || 24,
            maxSessionsPerDay: data.mentorshipPreferences.maxSessionsPerDay || 3,
            defaultSessionDuration: data.mentorshipPreferences.defaultSessionDuration || 60,
            autoAcceptBookings: data.mentorshipPreferences.autoAcceptBookings || false,
            allowRescheduling: true,
            allowCancellation: true,
          });
        }
      }
    } catch (error) {
      console.error("Failed to fetch mentorship preferences:", error);
      setMessage("Failed to load mentorship preferences");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMentorship = async () => {
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/settings/mentorship", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mentorshipPreferences: {
            autoAcceptBookings: mentorSettings.autoAcceptBookings,
            requireAdvanceNotice: mentorSettings.minimumNotice,
            maxSessionsPerDay: mentorSettings.maxSessionsPerDay,
            maxSessionsPerWeek: 25,
            sessionBufferMinutes: 15,
            allowWeekendBookings: true,
            allowEveningBookings: true,
            defaultSessionDuration: mentorSettings.defaultSessionDuration,
            googleCalendarIntegrated: getCalendarIntegration('google')?.connected || false,
            outlookCalendarIntegrated: getCalendarIntegration('outlook')?.connected || false,
          }
        })
      });

      if (response.ok) {
        setMessage("Mentorship preferences updated successfully!");
        setTimeout(() => setMessage(""), 3000);
      } else {
        const error = await response.json();
        setMessage(`Error: ${error.error}`);
      }
    } catch (error) {
      setMessage("Failed to update mentorship preferences");
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    fetchMentorshipPreferences();
    fetchCalendarIntegrations();
  }, []);

  useEffect(() => {
    handleOAuthCallback();
  }, [searchParams]);

  useEffect(() => {
    if (activeTab === 'availability' && userRole === 'MENTOR') {
      fetchAvailability(selectedDate);
    }
  }, [activeTab, selectedDate, userRole]);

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
          <h1 className="text-2xl font-bold text-gray-900">Mentorship Preferences</h1>
        </div>
        <p className="text-gray-600">
          {userRole === 'MENTOR' 
            ? 'Configure your availability and booking preferences.'
            : 'Set your learning goals and mentor matching preferences.'
          }
        </p>
      </div>

      {/* Role indicator */}
      <div className="mb-6">
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
          userRole === 'MENTOR' 
            ? 'bg-blue-100 text-blue-800' 
            : 'bg-purple-100 text-purple-800'
        }`}>
          {userRole === 'MENTOR' ? '🎓 Mentor Settings' : '📚 Mentee Settings'}
        </span>
      </div>

      {/* Message */}
      {message && (
        <div className={`mb-6 p-4 rounded-lg ${
          message.includes('Error') || message.includes('Failed')
            ? 'bg-red-50 border border-red-200 text-red-700'
            : 'bg-green-50 border border-green-200 text-green-700'
        }`}>
          {message}
        </div>
      )}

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
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Enhanced Availability Settings Tab with Calendar Integration */}
      {activeTab === 'availability' && userRole === 'MENTOR' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Availability & Calendar Integration</h2>
          
          {/* Calendar Integration Status */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center mb-2">
              <Calendar className="w-5 h-5 text-blue-600 mr-2" />
              <h3 className="font-medium text-blue-900">Calendar Sync Status</h3>
            </div>
            
            {calendarIntegrations.filter(i => i.connected).length > 0 ? (
              <div className="space-y-2">
                {calendarIntegrations.filter(i => i.connected).map((integration) => (
                  <div key={integration.provider} className="flex items-center justify-between">
                    <span className="text-sm text-blue-800">
                      {integration.provider === 'google' ? 'Google Calendar' : 'Outlook Calendar'}: 
                      Connected ({integration.email})
                    </span>
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-blue-800">
                <p className="mb-2">No calendar integrations connected.</p>
                <button
                  onClick={() => setActiveTab('calendar')}
                  className="text-blue-600 hover:text-blue-800 underline"
                >
                  Connect your calendar to automatically sync your availability →
                </button>
              </div>
            )}
          </div>

          {/* Date Selector and Availability View */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  View Availability for Date
                </label>
                <input
                  type="date"
                  value={selectedDate.toISOString().split('T')[0]}
                  onChange={(e) => setSelectedDate(new Date(e.target.value))}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <button
                onClick={() => fetchAvailability(selectedDate)}
                disabled={loadingAvailability}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loadingAvailability ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4 mr-2" />
                )}
                Refresh
              </button>
            </div>

            {/* Availability Slots */}
            <div>
              <h3 className="text-md font-medium text-gray-900 mb-4">
                Available Time Slots - {selectedDate.toLocaleDateString()}
              </h3>
              
              {loadingAvailability ? (
                <div className="text-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-600" />
                  <p className="text-gray-500 mt-2">Loading availability...</p>
                </div>
              ) : availabilitySlots.length > 0 ? (
                <div className="grid grid-cols-4 gap-2">
                  {availabilitySlots.map((slot, index) => (
                    <div
                      key={index}
                      className={`p-2 text-center text-sm rounded border ${
                        slot.available
                          ? 'bg-green-50 border-green-200 text-green-800'
                          : 'bg-red-50 border-red-200 text-red-800'
                      }`}
                    >
                      {new Date(slot.start).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                      <br />
                      <span className="text-xs">
                        {slot.available ? 'Available' : 'Busy'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                  <p>No availability data found</p>
                  <p className="text-sm">Connect your calendar to see availability</p>
                </div>
              )}
            </div>

            {/* Manual Settings */}
            <div className="border-t pt-6">
              <h3 className="text-md font-medium text-gray-900 mb-4">Manual Availability Settings</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Minimum Notice (hours)
                  </label>
                  <input
                    type="number"
                    value={mentorSettings.minimumNotice}
                    onChange={(e) => updateMentorSetting('minimumNotice', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Max Sessions Per Day
                  </label>
                  <input
                    type="number"
                    value={mentorSettings.maxSessionsPerDay}
                    onChange={(e) => updateMentorSetting('maxSessionsPerDay', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Booking Rules Tab */}
      {activeTab === 'booking-rules' && userRole === 'MENTOR' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Booking Rules</h2>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Default Session Duration (minutes)
                </label>
                <select
                  value={mentorSettings.defaultSessionDuration}
                  onChange={(e) => updateMentorSetting('defaultSessionDuration', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Auto-accept bookings</p>
                  <p className="text-sm text-gray-500">Automatically accept booking requests without review</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mentorSettings.autoAcceptBookings}
                    onChange={(e) => updateMentorSetting('autoAcceptBookings', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Allow rescheduling</p>
                  <p className="text-sm text-gray-500">Let mentees reschedule confirmed sessions</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mentorSettings.allowRescheduling}
                    onChange={(e) => updateMentorSetting('allowRescheduling', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Allow cancellation</p>
                  <p className="text-sm text-gray-500">Let mentees cancel confirmed sessions</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mentorSettings.allowCancellation}
                    onChange={(e) => updateMentorSetting('allowCancellation', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Calendar Integration Tab */}
      {activeTab === 'calendar' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Calendar Integration</h2>
          
          <div className="space-y-4">
            {/* Google Calendar Integration */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Globe className="w-6 h-6 text-blue-500" />
                  <div>
                    <h4 className="font-medium text-gray-900">Google Calendar</h4>
                    <p className="text-sm text-gray-500">
                      {getCalendarIntegration('google')?.connected 
                        ? `Connected to ${getCalendarIntegration('google')?.email}`
                        : 'Connect to sync your availability and sessions'
                      }
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {getCalendarIntegration('google')?.connected ? (
                    <>
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <button
                        onClick={() => disconnectCalendar('google')}
                        className="text-sm text-red-600 hover:text-red-800"
                      >
                        Disconnect
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={connectGoogleCalendar}
                      disabled={connecting === 'google'}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
                    >
                      {connecting === 'google' ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Connecting...
                        </>
                      ) : (
                        <>
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Connect
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Outlook Calendar Integration */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Globe className="w-6 h-6 text-blue-600" />
                  <div>
                    <h4 className="font-medium text-gray-900">Outlook Calendar</h4>
                    <p className="text-sm text-gray-500">
                      {getCalendarIntegration('outlook')?.connected 
                        ? `Connected to ${getCalendarIntegration('outlook')?.email}`
                        : 'Connect to sync with Microsoft Outlook'
                      }
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {getCalendarIntegration('outlook')?.connected ? (
                    <>
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <button
                        onClick={() => disconnectCalendar('outlook')}
                        className="text-sm text-red-600 hover:text-red-800"
                      >
                        Disconnect
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={connectOutlookCalendar}
                      disabled={connecting === 'outlook'}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
                    >
                      {connecting === 'outlook' ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Connecting...
                        </>
                      ) : (
                        <>
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Connect
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Integration Benefits */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 mr-3 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-green-900 mb-2">Benefits of Calendar Integration</h4>
                  <ul className="text-sm text-green-800 space-y-1">
                    <li>• Automatic availability sync - no manual updates needed</li>
                    <li>• Prevent double bookings by checking your existing events</li>
                    <li>• Real-time availability for mentees to see your free slots</li>
                    <li>• Automatic calendar invites for confirmed sessions</li>
                    <li>• Seamless integration with Google Meet for video calls</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mentee: Matching Preferences Tab */}
      {activeTab === 'matching' && userRole === 'MENTEE' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Mentor Matching</h2>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Experience Level
                </label>
                <select
                  value={menteeSettings.experienceLevel}
                  onChange={(e) => updateMenteeSetting('experienceLevel', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="entry">Entry Level (0-2 years)</option>
                  <option value="mid">Mid Level (3-5 years)</option>
                  <option value="senior">Senior Level (6+ years)</option>
                  <option value="executive">Executive Level</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Preferred Session Length
                </label>
                <select
                  value={menteeSettings.preferredSessionLength}
                  onChange={(e) => updateMenteeSetting('preferredSessionLength', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Career Goals
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {['Software Engineering', 'Product Management', 'Design', 'Marketing', 'Sales', 'Leadership', 'Entrepreneurship', 'Data Science'].map(goal => (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => {
                      const newGoals = menteeSettings.careerGoals.includes(goal)
                        ? menteeSettings.careerGoals.filter(g => g !== goal)
                        : [...menteeSettings.careerGoals, goal];
                      updateMenteeSetting('careerGoals', newGoals);
                    }}
                    className={`px-3 py-2 text-sm rounded-md border transition-colors text-left ${
                      menteeSettings.careerGoals.includes(goal)
                        ? "bg-purple-100 border-purple-300 text-purple-700"
                        : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Session Preferences Tab */}
      {activeTab === 'session-prefs' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Video Session Settings</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Default Video Quality</label>
              <select
                value={sessionPreferences.defaultVideoQuality}
                onChange={(e) => updateSessionPreference('defaultVideoQuality', e.target.value)}
                className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="auto">Auto (adaptive)</option>
                <option value="hd">HD (720p)</option>
                <option value="sd">SD (480p)</option>
              </select>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Auto-join meetings</p>
                  <p className="text-sm text-gray-500">Automatically join video calls when they start</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sessionPreferences.autoJoinMeeting}
                    onChange={(e) => updateSessionPreference('autoJoinMeeting', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Enable session recording</p>
                  <p className="text-sm text-gray-500">Allow recording of mentorship sessions</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sessionPreferences.enableRecording}
                    onChange={(e) => updateSessionPreference('enableRecording', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Allow screen sharing</p>
                  <p className="text-sm text-gray-500">Enable screen sharing during sessions</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sessionPreferences.allowScreenSharing}
                    onChange={(e) => updateSessionPreference('allowScreenSharing', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Save Button */}
      <button
        onClick={handleSaveMentorship}
        disabled={saving}
        className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center"
      >
        {saving ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Saving...
          </>
        ) : (
          'Save Changes'
        )}
      </button>
    </div>
  );
}