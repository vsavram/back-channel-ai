// src/app/(dashboard)/earnings/page.tsx
"use client";

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface EarningsStats {
  totalEarnings: number;
  thisMonth: number;
  lastMonth: number;
  thisYear: number;
  sessionsThisMonth: number;
  sessionsLastMonth: number;
  avgSessionLength: number;
  monthlyGrowth: number;
}

interface TopicEarnings {
  topic: string;
  sessions: number;
  earnings: number;
}

interface MonthlyData {
  month: string;
  earnings: number;
  sessions: number;
}

export default function EarningsPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<EarningsStats | null>(null);
  const [topicBreakdown, setTopicBreakdown] = useState<TopicEarnings[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [hourlyRate, setHourlyRate] = useState<number>(75);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (session?.user?.role === 'MENTOR') {
      fetchEarningsData();
    }
  }, [session]);

  const fetchEarningsData = async () => {
    try {
      const [statsRes, topicsRes, monthlyRes, profileRes] = await Promise.all([
        fetch('/api/mentors/earnings/stats'),
        fetch('/api/mentors/earnings/topics'),
        fetch('/api/mentors/earnings/monthly'),
        fetch('/api/mentors/profile')
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      if (topicsRes.ok) {
        const topicsData = await topicsRes.json();
        setTopicBreakdown(topicsData);
      }

      if (monthlyRes.ok) {
        const monthlyData = await monthlyRes.json();
        setMonthlyData(monthlyData);
      }

      if (profileRes.ok) {
        const profileData = await profileRes.json();
        setHourlyRate(Number(profileData.mentorProfile?.hourlyRate) || 75);
      }
    } catch (error) {
      console.error('Failed to fetch earnings data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateHourlyRate = async () => {
    setUpdating(true);
    try {
      const response = await fetch('/api/mentors/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ hourlyRate }),
      });

      if (response.ok) {
        alert('Hourly rate updated successfully!');
      } else {
        alert('Failed to update hourly rate');
      }
    } catch (error) {
      console.error('Update error:', error);
      alert('Failed to update hourly rate');
    } finally {
      setUpdating(false);
    }
  };

  if (session?.user?.role !== 'MENTOR') {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Access denied. Mentor role required.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Loading earnings data...</p>
      </div>
    );
  }

  const defaultStats: EarningsStats = {
    totalEarnings: 0,
    thisMonth: 0,
    lastMonth: 0,
    thisYear: 0,
    sessionsThisMonth: 0,
    sessionsLastMonth: 0,
    avgSessionLength: 0,
    monthlyGrowth: 0
  };

  const earningsStats = stats || defaultStats;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Earnings Dashboard</h1>
        <div className="text-sm text-gray-500">
          Platform fee: 10% • You keep 90% of all earnings
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Total Earnings</p>
              <p className="text-3xl font-bold">${earningsStats.totalEarnings.toLocaleString()}</p>
              <p className="text-green-100 text-xs mt-1">All time</p>
            </div>
            <svg className="w-8 h-8 text-green-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">This Month</p>
              <p className="text-2xl font-bold text-gray-900">${earningsStats.thisMonth.toLocaleString()}</p>
              {earningsStats.monthlyGrowth !== 0 && (
                <div className={`flex items-center text-xs mt-1 ${
                  earningsStats.monthlyGrowth > 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                  {earningsStats.monthlyGrowth > 0 ? '+' : ''}{earningsStats.monthlyGrowth.toFixed(1)}%
                </div>
              )}
            </div>
            <svg className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Sessions This Month</p>
              <p className="text-2xl font-bold text-gray-900">{earningsStats.sessionsThisMonth}</p>
              <p className="text-gray-500 text-xs mt-1">
                {earningsStats.sessionsThisMonth > earningsStats.sessionsLastMonth ? '+' : ''}
                {earningsStats.sessionsThisMonth - earningsStats.sessionsLastMonth} vs last month
              </p>
            </div>
            <svg className="w-6 h-6 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Avg Session</p>
              <p className="text-2xl font-bold text-gray-900">{earningsStats.avgSessionLength}min</p>
              <p className="text-gray-500 text-xs mt-1">
                ${((hourlyRate * earningsStats.avgSessionLength) / 60).toFixed(0)} per session
              </p>
            </div>
            <svg className="w-6 h-6 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Monthly Earnings Chart */}
      {monthlyData.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Earnings Trend</h3>
          <div className="space-y-3">
            {monthlyData.slice(-6).map((month, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{month.month}</p>
                  <p className="text-sm text-gray-500">{month.sessions} sessions</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">${month.earnings.toLocaleString()}</p>
                  <p className="text-sm text-gray-500">
                    ${(month.earnings / Math.max(month.sessions, 1)).toFixed(0)}/session
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Topic Breakdown */}
      {topicBreakdown.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Earnings by Expertise</h3>
          <div className="space-y-4">
            {topicBreakdown.map((topic, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{topic.topic}</h4>
                  <p className="text-sm text-gray-500">{topic.sessions} sessions</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">${topic.earnings.toLocaleString()}</p>
                  <p className="text-sm text-gray-500">
                    ${(topic.earnings / Math.max(topic.sessions, 1)).toFixed(0)}/session
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rate Settings */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Payment Settings
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Hourly Rate (USD)
            </label>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
                <input
                  type="number"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Number(e.target.value))}
                  className="px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-32"
                  min="10"
                  max="500"
                />
                <span className="text-gray-500">per hour</span>
              </div>
              <button
                onClick={updateHourlyRate}
                disabled={updating}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {updating ? 'Updating...' : 'Update Rate'}
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              After 10% platform fee: ${(hourlyRate * 0.9).toFixed(0)}/hour
            </p>
          </div>
        </div>
      </div>

      {/* Payment Info */}
      <div className="bg-blue-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">Payment Information</h3>
        <div className="space-y-2 text-sm text-blue-800">
          <p>• Payments are processed through Stripe and deposited to your account</p>
          <p>• BackChannel takes a 10% platform fee from each completed session</p>
          <p>• Payments are released after successful session completion</p>
          <p>• You can update your payment details in your profile settings</p>
        </div>
      </div>
    </div>
  );
}