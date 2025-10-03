// src/components/settings/SettingsDropdown.tsx
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Settings, 
  User, 
  CreditCard, 
  Bell, 
  Shield, 
  Calendar, 
  MessageCircle, 
  LogOut,
  ChevronRight
} from 'lucide-react';

interface SettingsDropdownProps {
  user: {
    id: string;
    email: string;
    role: string;
    name?: string | null;
  };
  onSignOut: () => void;
}

export function SettingsDropdown({ user, onSignOut }: SettingsDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const quickAccessItems = [
    {
      id: 'account',
      label: 'Account Settings',
      icon: User,
      path: '/settings/account',
      description: 'Personal info, email, password'
    },
    {
      id: 'billing',
      label: 'Billing & Payments',
      icon: CreditCard,
      path: '/settings/billing',
      description: 'Payment methods, invoices'
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      path: '/settings/notifications',
      description: 'Email, session reminders'
    },
    {
      id: 'privacy',
      label: 'Privacy & Security',
      icon: Shield,
      path: '/settings/privacy',
      description: '2FA, privacy settings'
    }
  ];

  const handleItemClick = (path: string) => {
    router.push(path);
    setIsOpen(false);
  };

  const getUserInitials = () => {
    if (user.name) {
      return user.name.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    return user.email[0].toUpperCase();
  };

  const getUserDisplayName = () => {
    return user.name || user.email.split('@')[0];
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* User Profile Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
          <span className="text-white text-sm font-semibold">
            {getUserInitials()}
          </span>
        </div>
        <div className="hidden md:block text-left">
          <p className="text-sm font-medium text-gray-900">
            {getUserDisplayName()}
          </p>
          <p className="text-xs text-gray-500 capitalize">
            {user.role.toLowerCase()}
          </p>
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
          {/* User Info Header */}
          <div className="px-4 py-3 border-b border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold">
                  {getUserInitials()}
                </span>
              </div>
              <div>
                <p className="font-medium text-gray-900">{getUserDisplayName()}</p>
                <p className="text-sm text-gray-500">{user.email}</p>
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mt-1">
                  {user.role === 'MENTOR' ? '🎓 Mentor' : '📚 Mentee'}
                </span>
              </div>
            </div>
          </div>

          {/* All Settings Button */}
          <div className="px-4 py-3 border-b border-gray-100">
            <button
              onClick={() => handleItemClick('/settings')}
              className="w-full flex items-center space-x-3 p-3 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors"
            >
              <Settings className="w-5 h-5 text-blue-600" />
              <div className="text-left">
                <p className="font-medium text-blue-900">All Settings</p>
                <p className="text-sm text-blue-700">Access complete settings menu</p>
              </div>
              <ChevronRight className="w-4 h-4 text-blue-600 ml-auto" />
            </button>
          </div>

          {/* Quick Access */}
          <div className="py-2">
            <div className="px-4 py-2">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Quick Access</p>
            </div>
            
            {quickAccessItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item.path)}
                  className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors flex items-center justify-between group"
                >
                  <div className="flex items-center space-x-3">
                    <Icon className="w-4 h-4 text-gray-500 group-hover:text-gray-700" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{item.label}</p>
                      <p className="text-xs text-gray-500">{item.description}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
                </button>
              );
            })}
          </div>

          {/* Sign Out */}
          <div className="border-t border-gray-100 pt-2">
            <button
              onClick={onSignOut}
              className="w-full px-4 py-2 text-left hover:bg-gray-50 transition-colors flex items-center space-x-3 group"
            >
              <LogOut className="w-4 h-4 text-gray-500 group-hover:text-gray-700" />
              <span className="text-sm font-medium text-gray-900">Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}