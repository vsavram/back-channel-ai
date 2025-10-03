// src/components/settings/CommunicationSettingsPage.tsx
"use client";

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { 
  MessageCircle, 
  Video, 
  Globe, 
  ArrowLeft,
  Clock,
  Mic,
  Camera,
  Headphones,
  Settings,
  CheckCircle,
  AlertCircle,
  Volume2,
  MicOff,
  VideoOff
} from 'lucide-react';

export default function CommunicationSettingsPage() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'language');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [languageSettings, setLanguageSettings] = useState({
    primaryLanguage: 'en',
    secondaryLanguages: ['es', 'fr'],
    timezone: 'America/New_York',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h'
  });

  const [videoSettings, setVideoSettings] = useState({
    camera: 'default',
    microphone: 'default',
    speakers: 'default',
    videoQuality: 'auto',
    audioQuality: 'high',
    noiseCancellation: true,
    autoAdjustVolume: true,
    echoCancellation: true,
    backgroundBlur: false,
    virtualBackground: 'none'
  });

  const [messagingSettings, setMessagingSettings] = useState({
    availabilityStatus: 'auto', // auto, online, busy, away, offline
    showTypingIndicator: true,
    readReceipts: true,
    allowDirectMessages: true,
    messageRetention: 90, // days
    autoTranslate: false,
    profanityFilter: true,
    allowFileSharing: true,
    maxFileSize: 10, // MB
    allowedFileTypes: ['pdf', 'doc', 'img', 'txt'],
    workingHours: {
      enabled: true,
      start: '09:00',
      end: '17:00',
      timezone: 'America/New_York'
    }
  });

  const [devices, setDevices] = useState([
    { id: 'cam1', type: 'camera', name: 'MacBook Pro Camera', isDefault: true },
    { id: 'cam2', type: 'camera', name: 'Logitech HD Webcam', isDefault: false },
    { id: 'mic1', type: 'microphone', name: 'MacBook Pro Microphone', isDefault: true },
    { id: 'mic2', type: 'microphone', name: 'Blue Yeti Microphone', isDefault: false },
    { id: 'spk1', type: 'speakers', name: 'MacBook Pro Speakers', isDefault: true },
    { id: 'spk2', type: 'speakers', name: 'AirPods Pro', isDefault: false },
  ]);

  const tabs = [
    { id: 'language', label: 'Language & Region', icon: Globe },
    { id: 'video', label: 'Video Call Settings', icon: Video },
    { id: 'messaging', label: 'Messaging Preferences', icon: MessageCircle },
  ];

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Spanish', flag: '🇪🇸' },
    { code: 'fr', name: 'French', flag: '🇫🇷' },
    { code: 'de', name: 'German', flag: '🇩🇪' },
    { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
    { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
    { code: 'ko', name: 'Korean', flag: '🇰🇷' },
    { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
    { code: 'it', name: 'Italian', flag: '🇮🇹' },
    { code: 'ru', name: 'Russian', flag: '🇷🇺' }
  ];

  const timezones = [
    { value: 'America/New_York', label: 'Eastern Time (ET)', offset: 'UTC-5' },
    { value: 'America/Chicago', label: 'Central Time (CT)', offset: 'UTC-6' },
    { value: 'America/Denver', label: 'Mountain Time (MT)', offset: 'UTC-7' },
    { value: 'America/Los_Angeles', label: 'Pacific Time (PT)', offset: 'UTC-8' },
    { value: 'Europe/London', label: 'London (GMT)', offset: 'UTC+0' },
    { value: 'Europe/Paris', label: 'Paris (CET)', offset: 'UTC+1' },
    { value: 'Europe/Berlin', label: 'Berlin (CET)', offset: 'UTC+1' },
    { value: 'Asia/Tokyo', label: 'Tokyo (JST)', offset: 'UTC+9' },
    { value: 'Asia/Shanghai', label: 'Shanghai (CST)', offset: 'UTC+8' },
    { value: 'Australia/Sydney', label: 'Sydney (AEDT)', offset: 'UTC+11' }
  ];

  const virtualBackgrounds = [
    { id: 'none', name: 'None', preview: null },
    { id: 'blur', name: 'Background Blur', preview: null },
    { id: 'office', name: 'Modern Office', preview: '/backgrounds/office.jpg' },
    { id: 'library', name: 'Library', preview: '/backgrounds/library.jpg' },
    { id: 'nature', name: 'Nature Scene', preview: '/backgrounds/nature.jpg' },
    { id: 'abstract', name: 'Abstract Pattern', preview: '/backgrounds/abstract.jpg' }
  ];

  useEffect(() => {
    fetchCommunicationSettings();
  }, []);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && ['language', 'video', 'messaging'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const fetchCommunicationSettings = async () => {
    try {
      const response = await fetch("/api/settings/communication");
      if (response.ok) {
        const data = await response.json();
        
        setLanguageSettings({
          primaryLanguage: data.language,
          secondaryLanguages: [],
          timezone: data.timezone,
          dateFormat: data.dateFormat,
          timeFormat: data.timeFormat,
        });

        setVideoSettings({
          ...videoSettings,
          videoQuality: data.videoQuality,
          audioQuality: 'high',
          noiseCancellation: true,
          autoAdjustVolume: true,
          echoCancellation: true,
          backgroundBlur: data.videoEnabled === false,
          virtualBackground: 'none'
        });
      }
    } catch (error) {
      console.error("Failed to fetch communication settings:", error);
      setMessage("Failed to load communication settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCommunication = async () => {
    setSaving(true);
    setMessage("");

    try {
      const combinedSettings = {
        language: languageSettings.primaryLanguage,
        timezone: languageSettings.timezone,
        dateFormat: languageSettings.dateFormat,
        timeFormat: languageSettings.timeFormat,
        videoQuality: videoSettings.videoQuality,
        audioEnabled: videoSettings.audioQuality !== 'off',
        videoEnabled: !videoSettings.backgroundBlur,
        screenShareEnabled: true,
        autoJoinMeetings: false,
      };

      const response = await fetch("/api/settings/communication", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(combinedSettings)
      });

      if (response.ok) {
        setMessage("Communication settings updated successfully!");
        setTimeout(() => setMessage(""), 3000);
      } else {
        const error = await response.json();
        setMessage(`Error: ${error.error}`);
      }
    } catch (error) {
      setMessage("Failed to update communication settings");
    } finally {
      setSaving(false);
    }
  };

  const updateLanguageSetting = (setting: string, value: any) => {
    setLanguageSettings(prev => ({ ...prev, [setting]: value }));
  };

  const updateVideoSetting = (setting: string, value: any) => {
    setVideoSettings(prev => ({ ...prev, [setting]: value }));
  };

  const updateMessagingSetting = (setting: string, value: any) => {
    setMessagingSettings(prev => ({ ...prev, [setting]: value }));
  };

  const toggleSecondaryLanguage = (langCode: string) => {
    const current = languageSettings.secondaryLanguages;
    const updated = current.includes(langCode)
      ? current.filter(l => l !== langCode)
      : [...current, langCode];
    updateLanguageSetting('secondaryLanguages', updated);
  };

  const testDevice = (deviceType: string) => {
    console.log(`Testing ${deviceType}...`);
    // Implement device testing logic
  };

  const setDefaultDevice = (deviceId: string, type: string) => {
    setDevices(prev => 
      prev.map(device => ({
        ...device,
        isDefault: device.type === type ? device.id === deviceId : device.isDefault
      }))
    );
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
          <h1 className="text-2xl font-bold text-gray-900">Communication Settings</h1>
        </div>
        <p className="text-gray-600">Configure your language, video call, and messaging preferences.</p>
      </div>

      {message && (
        <div className={`mb-6 p-4 rounded-md ${message.includes("Error") ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`}>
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

      {/* Language & Region Tab */}
      {activeTab === 'language' && (
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Primary Language</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => updateLanguageSetting('primaryLanguage', lang.code)}
                  className={`p-3 rounded-lg border transition-colors flex items-center space-x-3 ${
                    languageSettings.primaryLanguage === lang.code
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="text-lg">{lang.flag}</span>
                  <span className="font-medium">{lang.name}</span>
                  {languageSettings.primaryLanguage === lang.code && (
                    <CheckCircle className="w-4 h-4 text-blue-600 ml-auto" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Secondary Languages</h2>
            <p className="text-sm text-gray-600 mb-4">
              Select additional languages you're comfortable using during sessions.
            </p>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {languages.filter(lang => lang.code !== languageSettings.primaryLanguage).map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => toggleSecondaryLanguage(lang.code)}
                  className={`p-3 rounded-lg border transition-colors flex items-center space-x-3 ${
                    languageSettings.secondaryLanguages.includes(lang.code)
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="text-lg">{lang.flag}</span>
                  <span className="font-medium">{lang.name}</span>
                  {languageSettings.secondaryLanguages.includes(lang.code) && (
                    <CheckCircle className="w-4 h-4 text-green-600 ml-auto" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Regional Settings</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Timezone
                </label>
                <select
                  value={languageSettings.timezone}
                  onChange={(e) => updateLanguageSetting('timezone', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {timezones.map((tz) => (
                    <option key={tz.value} value={tz.value}>
                      {tz.label} ({tz.offset})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date Format
                </label>
                <select
                  value={languageSettings.dateFormat}
                  onChange={(e) => updateLanguageSetting('dateFormat', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="MM/DD/YYYY">MM/DD/YYYY (US)</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY (UK)</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD (ISO)</option>
                  <option value="DD.MM.YYYY">DD.MM.YYYY (German)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Time Format
                </label>
                <select
                  value={languageSettings.timeFormat}
                  onChange={(e) => updateLanguageSetting('timeFormat', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="12h">12-hour (AM/PM)</option>
                  <option value="24h">24-hour</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video Call Settings Tab */}
      {activeTab === 'video' && (
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Camera & Audio Devices</h2>
            
            <div className="space-y-6">
              {/* Camera Settings */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3 flex items-center">
                  <Camera className="w-4 h-4 mr-2" />
                  Camera
                </h3>
                <div className="space-y-2">
                  {devices.filter(d => d.type === 'camera').map((device) => (
                    <div key={device.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <input
                          type="radio"
                          name="camera"
                          checked={device.isDefault}
                          onChange={() => setDefaultDevice(device.id, 'camera')}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium text-gray-900">{device.name}</span>
                      </div>
                      <button
                        onClick={() => testDevice('camera')}
                        className="text-sm text-blue-600 hover:text-blue-800"
                      >
                        Test
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Microphone Settings */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3 flex items-center">
                  <Mic className="w-4 h-4 mr-2" />
                  Microphone
                </h3>
                <div className="space-y-2">
                  {devices.filter(d => d.type === 'microphone').map((device) => (
                    <div key={device.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <input
                          type="radio"
                          name="microphone"
                          checked={device.isDefault}
                          onChange={() => setDefaultDevice(device.id, 'microphone')}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium text-gray-900">{device.name}</span>
                      </div>
                      <button
                        onClick={() => testDevice('microphone')}
                        className="text-sm text-blue-600 hover:text-blue-800"
                      >
                        Test
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Speaker Settings */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3 flex items-center">
                  <Headphones className="w-4 h-4 mr-2" />
                  Speakers
                </h3>
                <div className="space-y-2">
                  {devices.filter(d => d.type === 'speakers').map((device) => (
                    <div key={device.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <input
                          type="radio"
                          name="speakers"
                          checked={device.isDefault}
                          onChange={() => setDefaultDevice(device.id, 'speakers')}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium text-gray-900">{device.name}</span>
                      </div>
                      <button
                        onClick={() => testDevice('speakers')}
                        className="text-sm text-blue-600 hover:text-blue-800"
                      >
                        Test
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Video Quality & Audio</h2>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Video Quality
                  </label>
                  <select
                    value={videoSettings.videoQuality}
                    onChange={(e) => updateVideoSetting('videoQuality', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="auto">Auto (adaptive)</option>
                    <option value="hd">HD (720p)</option>
                    <option value="sd">SD (480p)</option>
                    <option value="low">Low (360p)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Audio Quality
                  </label>
                  <select
                    value={videoSettings.audioQuality}
                    onChange={(e) => updateVideoSetting('audioQuality', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="high">High Quality</option>
                    <option value="medium">Medium Quality</option>
                    <option value="low">Low Bandwidth</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">Noise Cancellation</p>
                    <p className="text-sm text-gray-500">Reduce background noise during calls</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={videoSettings.noiseCancellation}
                      onChange={(e) => updateVideoSetting('noiseCancellation', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">Echo Cancellation</p>
                    <p className="text-sm text-gray-500">Prevent audio echo and feedback</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={videoSettings.echoCancellation}
                      onChange={(e) => updateVideoSetting('echoCancellation', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">Auto-adjust Volume</p>
                    <p className="text-sm text-gray-500">Automatically normalize audio levels</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={videoSettings.autoAdjustVolume}
                      onChange={(e) => updateVideoSetting('autoAdjustVolume', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Virtual Background</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {virtualBackgrounds.map((bg) => (
                <button
                  key={bg.id}
                  onClick={() => updateVideoSetting('virtualBackground', bg.id)}
                  className={`p-4 rounded-lg border transition-colors ${
                    videoSettings.virtualBackground === bg.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="aspect-video bg-gray-100 rounded mb-2 flex items-center justify-center">
                    {bg.id === 'none' && <VideoOff className="w-6 h-6 text-gray-400" />}
                    {bg.id === 'blur' && <div className="w-full h-full bg-gradient-to-r from-gray-200 to-gray-300 rounded filter blur-sm"></div>}
                    {bg.preview && <div className="w-full h-full bg-gray-300 rounded flex items-center justify-center text-xs text-gray-600">Preview</div>}
                  </div>
                  <p className="text-sm font-medium text-center">{bg.name}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Messaging Preferences Tab */}
      {activeTab === 'messaging' && (
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Availability Status</h2>
            
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  type="radio"
                  id="auto"
                  name="availability"
                  value="auto"
                  checked={messagingSettings.availabilityStatus === 'auto'}
                  onChange={(e) => updateMessagingSetting('availabilityStatus', e.target.value)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="auto" className="ml-3 block text-sm text-gray-700">
                  <div className="font-medium">Automatic</div>
                  <div className="text-gray-500">Set status based on activity</div>
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="radio"
                  id="online"
                  name="availability"
                  value="online"
                  checked={messagingSettings.availabilityStatus === 'online'}
                  onChange={(e) => updateMessagingSetting('availabilityStatus', e.target.value)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="online" className="ml-3 block text-sm text-gray-700">
                  <div className="font-medium flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                    Online
                  </div>
                  <div className="text-gray-500">Available for messages</div>
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="radio"
                  id="busy"
                  name="availability"
                  value="busy"
                  checked={messagingSettings.availabilityStatus === 'busy'}
                  onChange={(e) => updateMessagingSetting('availabilityStatus', e.target.value)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="busy" className="ml-3 block text-sm text-gray-700">
                  <div className="font-medium flex items-center">
                    <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                    Busy
                  </div>
                  <div className="text-gray-500">Do not disturb</div>
                </label>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Working Hours</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Enable working hours</p>
                  <p className="text-sm text-gray-500">Only receive messages during business hours</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={messagingSettings.workingHours.enabled}
                    onChange={(e) => updateMessagingSetting('workingHours', {
                      ...messagingSettings.workingHours,
                      enabled: e.target.checked
                    })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {messagingSettings.workingHours.enabled && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Time
                    </label>
                    <input
                      type="time"
                      value={messagingSettings.workingHours.start}
                      onChange={(e) => updateMessagingSetting('workingHours', {
                        ...messagingSettings.workingHours,
                        start: e.target.value
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Time
                    </label>
                    <input
                      type="time"
                      value={messagingSettings.workingHours.end}
                      onChange={(e) => updateMessagingSetting('workingHours', {
                        ...messagingSettings.workingHours,
                        end: e.target.value
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Timezone
                    </label>
                    <select
                      value={messagingSettings.workingHours.timezone}
                      onChange={(e) => updateMessagingSetting('workingHours', {
                        ...messagingSettings.workingHours,
                        timezone: e.target.value
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {timezones.map((tz) => (
                        <option key={tz.value} value={tz.value}>
                          {tz.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Message Settings</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Show typing indicator</p>
                  <p className="text-sm text-gray-500">Let others know when you're typing</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={messagingSettings.showTypingIndicator}
                    onChange={(e) => updateMessagingSetting('showTypingIndicator', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Read receipts</p>
                  <p className="text-sm text-gray-500">Show when you've read messages</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={messagingSettings.readReceipts}
                    onChange={(e) => updateMessagingSetting('readReceipts', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Auto-translate messages</p>
                  <p className="text-sm text-gray-500">Automatically translate messages to your primary language</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={messagingSettings.autoTranslate}
                    onChange={(e) => updateMessagingSetting('autoTranslate', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message retention (days)
                </label>
                <select
                  value={messagingSettings.messageRetention}
                  onChange={(e) => updateMessagingSetting('messageRetention', parseInt(e.target.value))}
                  className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={30}>30 days</option>
                  <option value={90}>90 days</option>
                  <option value={180}>6 months</option>
                  <option value={365}>1 year</option>
                  <option value={0}>Forever</option>
                </select>
                <p className="text-sm text-gray-500 mt-1">
                  Messages older than this will be automatically deleted
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">File Sharing</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Allow file sharing</p>
                  <p className="text-sm text-gray-500">Let users send files in messages</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={messagingSettings.allowFileSharing}
                    onChange={(e) => updateMessagingSetting('allowFileSharing', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {messagingSettings.allowFileSharing && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Maximum file size (MB)
                    </label>
                    <select
                      value={messagingSettings.maxFileSize}
                      onChange={(e) => updateMessagingSetting('maxFileSize', parseInt(e.target.value))}
                      className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value={5}>5 MB</option>
                      <option value={10}>10 MB</option>
                      <option value={25}>25 MB</option>
                      <option value={50}>50 MB</option>
                      <option value={100}>100 MB</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Allowed file types
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {[
                        { id: 'pdf', label: 'PDF Documents' },
                        { id: 'doc', label: 'Word Documents' },
                        { id: 'img', label: 'Images' },
                        { id: 'txt', label: 'Text Files' },
                        { id: 'xls', label: 'Spreadsheets' },
                        { id: 'ppt', label: 'Presentations' },
                        { id: 'video', label: 'Videos' },
                        { id: 'audio', label: 'Audio Files' }
                      ].map(type => (
                        <label key={type.id} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={messagingSettings.allowedFileTypes.includes(type.id)}
                            onChange={(e) => {
                              const current = messagingSettings.allowedFileTypes;
                              const updated = e.target.checked
                                ? [...current, type.id]
                                : current.filter(t => t !== type.id);
                              updateMessagingSetting('allowedFileTypes', updated);
                            }}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700">{type.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Save Button */}
      <div className="mt-6 flex justify-end">
        <button
          onClick={handleSaveCommunication}
          disabled={saving}
          className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}