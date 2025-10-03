// src/components/settings/SettingsLayout.tsx
'use client';

import React, { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { 
  Settings, 
  User, 
  CreditCard, 
  Bell, 
  Shield, 
  Calendar, 
  MessageCircle,
  ChevronRight,
  ChevronDown,
  Mail,
  Phone,
  DollarSign,
  Eye,
  Lock,
  Globe,
  Clock,
  Video,
  Heart,
  Download,
  ArrowLeft
} from 'lucide-react';

interface SettingsCategory {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  items: {
    id: string;
    label: string;
    path: string;
  }[];
}

interface SettingsLayoutProps {
  children: React.ReactNode;
  userRole?: 'MENTOR' | 'MENTEE' | 'ADMIN';
}

export function SettingsLayout({ children, userRole = 'MENTEE' }: SettingsLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['account']);

  const settingsCategories: SettingsCategory[] = [
    {
      id: 'account',
      label: 'Account Settings',
      icon: User,
      items: [
        { id: 'personal', label: 'Personal Information', path: '/settings/account' },
        { id: 'email', label: 'Email Addresses', path: '/settings/account/email' },
        { id: 'phone', label: 'Phone Number', path: '/settings/account/phone' },
        { id: 'password', label: 'Change Password', path: '/settings/account/password' },
      ]
    },
    {
      id: 'billing',
      label: 'Billing & Payments',
      icon: CreditCard,
      items: [
        { id: 'payment-methods', label: 'Payment Methods', path: '/settings/billing' },
        { id: 'billing-address', label: 'Billing Address', path: '/settings/billing/address' },
        { id: 'invoices', label: 'Invoice History', path: '/settings/billing/invoices' },
        ...(userRole === 'MENTOR' ? [
          { id: 'payout', label: 'Payout Settings', path: '/settings/billing/payout' },
        ] : [])
      ]
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      items: [
        { id: 'email-notifications', label: 'Email Notifications', path: '/settings/notifications' },
        { id: 'session-reminders', label: 'Session Reminders', path: '/settings/notifications/sessions' },
        { id: 'messages', label: 'Message Notifications', path: '/settings/notifications/messages' },
      ]
    },
    {
      id: 'privacy',
      label: 'Privacy & Security',
      icon: Shield,
      items: [
        { id: 'two-factor', label: 'Two-Factor Authentication', path: '/settings/privacy/2fa' },
        { id: 'privacy-settings', label: 'Privacy Settings', path: '/settings/privacy' },
        { id: 'login-activity', label: 'Login Activity', path: '/settings/privacy/activity' },
        { id: 'data-export', label: 'Data Export', path: '/settings/privacy/export' },
      ]
    },
    {
      id: 'mentorship',
      label: 'Mentorship Preferences',
      icon: Calendar,
      items: [
        ...(userRole === 'MENTOR' ? [
          { id: 'availability', label: 'Availability Settings', path: '/settings/mentorship/availability' },
          { id: 'booking-preferences', label: 'Booking Preferences', path: '/settings/mentorship/booking' },
          { id: 'session-settings', label: 'Session Settings', path: '/settings/mentorship/sessions' },
        ] : [
          { id: 'learning-goals', label: 'Learning Goals', path: '/settings/mentorship/goals' },
          { id: 'mentor-preferences', label: 'Mentor Preferences', path: '/settings/mentorship/preferences' },
        ])
      ]
    },
    {
      id: 'communication',
      label: 'Communication',
      icon: MessageCircle,
      items: [
        { id: 'chat-settings', label: 'Chat Settings', path: '/settings/communication/chat' },
        { id: 'video-settings', label: 'Video Call Settings', path: '/settings/communication/video' },
        { id: 'language', label: 'Language & Timezone', path: '/settings/communication/language' },
      ]
    }
  ];

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const isActiveItem = (path: string) => {
    return pathname === path || pathname.startsWith(path + '/');
  };

  const getActiveCategory = () => {
    for (const category of settingsCategories) {
      for (const item of category.items) {
        if (isActiveItem(item.path)) {
          return category.id;
        }
      }
    }
    return null;
  };

  const activeCategory = getActiveCategory();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="py-6">
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => router.push('/dashboard')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
              <p className="text-gray-600">Manage your account and application preferences</p>
            </div>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Sidebar */}
          <div className="w-80 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-4 border-b border-gray-200">
                <h2 className="font-semibold text-gray-900 flex items-center">
                  <Settings className="w-5 h-5 mr-2" />
                  Settings Menu
                </h2>
              </div>
              
              <nav className="p-2">
                {settingsCategories.map((category) => {
                  const Icon = category.icon;
                  const isExpanded = expandedCategories.includes(category.id);
                  const isCategoryActive = activeCategory === category.id;
                  
                  return (
                    <div key={category.id} className="mb-1">
                      {/* Category Header */}
                      <button
                        onClick={() => toggleCategory(category.id)}
                        className={`w-full flex items-center justify-between px-3 py-2 text-left rounded-lg transition-colors ${
                          isCategoryActive 
                            ? 'bg-blue-50 text-blue-700' 
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center">
                          <Icon className="w-5 h-5 mr-3" />
                          <span className="font-medium">{category.label}</span>
                        </div>
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>
                      
                      {/* Category Items */}
                      {isExpanded && (
                        <div className="mt-1 ml-8 space-y-1">
                          {category.items.map((item) => (
                            <button
                              key={item.id}
                              onClick={() => {
                                // Always redirect to main category page with tab parameter
                                if (category.id === 'billing') {
                                  router.push(`/settings/billing?tab=${item.id}`);
                                } else if (category.id === 'account') {
                                  const tabName = item.id === 'personal' ? 'personal' : item.id;
                                  router.push(`/settings/account?tab=${tabName}`);
                                } else if (category.id === 'notifications') {
                                  router.push(`/settings/notifications?tab=${item.id}`);
                                } else if (category.id === 'privacy') {
                                  router.push(`/settings/privacy?tab=${item.id}`);
                                } else if (category.id === 'mentorship') {
                                  router.push(`/settings/mentorship?tab=${item.id}`);
                                } else if (category.id === 'communication') {
                                  router.push(`/settings/communication?tab=${item.id}`);
                                } else {
                                  // Fallback for any other categories
                                  router.push(item.path);
                                }
                              }}
                              className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-colors ${
                                isActiveItem(item.path)
                                  ? 'bg-blue-100 text-blue-700 font-medium'
                                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                              }`}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-6">
                {children}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}