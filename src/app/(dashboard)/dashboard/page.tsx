// src/app/(dashboard)/dashboard/page.tsx
"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner";

interface DashboardStats {
  totalSessions: number;
  upcomingSessions: number;
  completedSessions: number;
  totalEarnings?: number;
  totalHours?: number;
}

interface ProfileData {
  profile: any;
  mentorProfile: any;
  isNewUser: boolean;
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const [stats, setStats] = useState<DashboardStats>({
    totalSessions: 0,
    upcomingSessions: 0,
    completedSessions: 0,
    totalEarnings: 0,
    totalHours: 0,
  });
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  // Check URL params for onboarding states
  const setupComplete = searchParams.get("setup") === "complete";
  const isWelcome = searchParams.get("welcome") === "true";

  useEffect(() => {
    if (session?.user) {
      fetchDashboardData();
    }
  }, [session]);

  const fetchDashboardData = async () => {
    try {
      // Fetch profile data to check onboarding status
      const profileRes = await fetch("/api/profile");
      let profileInfo = null;
      if (profileRes.ok) {
        profileInfo = await profileRes.json();
        setProfileData({
          profile: profileInfo.profile,
          mentorProfile: profileInfo.mentorProfile,
          isNewUser: !profileInfo.profile?.onboardingCompleted
        });
      }

      // Use your existing bookings API to fetch dashboard stats
      const response = await fetch('/api/bookings');
      if (response.ok) {
        const bookings = await response.json();
        
        const now = new Date();
        const upcomingBookings = bookings.filter((booking: any) => 
          new Date(booking.scheduledAt) > now && booking.status === 'ACCEPTED'
        );
        
        const completedBookings = bookings.filter((booking: any) => 
          booking.status === 'COMPLETED'
        );

        const isMentor = session?.user.role === 'MENTOR';

        let calculatedStats: DashboardStats = {
          totalSessions: completedBookings.length,
          upcomingSessions: upcomingBookings.length,
          completedSessions: completedBookings.length,
        };

        if (isMentor) {
          // Calculate total earnings for mentors
          const totalEarnings = completedBookings.reduce((sum: number, booking: any) => {
            return sum + (booking.payment ? Number(booking.payment.amount) * 0.9 : 0); // 90% after platform fee
          }, 0);
          calculatedStats.totalEarnings = totalEarnings;
        } else {
          // Calculate total hours for mentees
          const totalHours = completedBookings.reduce((sum: number, booking: any) => {
            return sum + (booking.duration || 30); // default 30 min if no duration
          }, 0);
          calculatedStats.totalHours = Math.round(totalHours / 60 * 10) / 10; // Convert to hours with 1 decimal
        }

        setStats(calculatedStats);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateProfileCompletion = () => {
    if (!profileData?.profile) return 0;
    
    const fields = [
      profileData.profile.firstName,
      profileData.profile.lastName,
      profileData.profile.bio,
      profileData.profile.location,
    ];

    const isMentor = session?.user.role === "MENTOR";
    if (isMentor && profileData.mentorProfile) {
      fields.push(
        profileData.mentorProfile.company,
        profileData.mentorProfile.jobTitle,
        profileData.mentorProfile.industry,
        profileData.mentorProfile.specialties?.length > 0 ? "specialties" : null,
        profileData.mentorProfile.hourlyRate > 0 ? "rate" : null
      );
    }

    const completed = fields.filter(field => 
      field && (typeof field === 'string' ? field.trim() : true)
    ).length;

    return Math.round((completed / fields.length) * 100);
  };

  if (!session) {
    return <div>Loading...</div>;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const isMentor = session.user.role === "MENTOR";
  const profileCompletion = calculateProfileCompletion();

  return (
    <div className="space-y-8">
      {/* Welcome Banner - NEW */}
      <WelcomeBanner 
        isNewUser={profileData?.isNewUser || isWelcome}
        setupComplete={setupComplete}
        profileComplete={profileCompletion}
      />

      {/* Original Welcome Section - Enhanced */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {session.user.name || session.user.email}!
        </h1>
        <p className="text-gray-600">
          {isMentor 
            ? "Manage your mentorship sessions and help others grow their careers."
            : "Continue your learning journey with expert mentors."
          }
        </p>
      </div>

      {/* Enhanced Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Profile Completion - NEW */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Profile Complete
                  </dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-gray-900">
                      {profileCompletion}%
                    </div>
                    <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${profileCompletion}%` }}
                      />
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Your existing stats cards - Enhanced */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Completed Sessions
                  </dt>
                  <dd className="text-2xl font-semibold text-gray-900">
                    {stats.completedSessions}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Upcoming Sessions
                  </dt>
                  <dd className="text-2xl font-semibold text-gray-900">
                    {stats.upcomingSessions}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Conditional 4th card based on role */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {isMentor ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  )}
                </svg>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    {isMentor ? "Total Earnings" : "Total Hours"}
                  </dt>
                  <dd className="text-2xl font-semibold text-gray-900">
                    {isMentor ? `$${stats.totalEarnings?.toFixed(0) || 0}` : `${stats.totalHours}h`}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Your existing Quick Actions - Enhanced */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isMentor ? (
          <>
            <div className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-gray-900">
                    <Link href="/availability" className="hover:text-blue-600">
                      Manage Availability
                    </Link>
                  </h3>
                  <p className="text-sm text-gray-500">Set your available time slots</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-gray-900">
                    <Link href="/earnings" className="hover:text-green-600">
                      View Earnings
                    </Link>
                  </h3>
                  <p className="text-sm text-gray-500">Track your mentoring income</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-gray-900">
                    <Link href="/profile" className="hover:text-purple-600">
                      Update Profile
                    </Link>
                  </h3>
                  <p className="text-sm text-gray-500">Keep your mentor profile current</p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-gray-900">
                    <Link href="/mentors" className="hover:text-blue-600">
                      Find Mentors
                    </Link>
                  </h3>
                  <p className="text-sm text-gray-500">Browse and book sessions</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-gray-900">
                    <Link href="/sessions" className="hover:text-green-600">
                      My Sessions
                    </Link>
                  </h3>
                  <p className="text-sm text-gray-500">View upcoming and past sessions</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-gray-900">
                    <Link href="/profile" className="hover:text-purple-600">
                      Update Profile
                    </Link>
                  </h3>
                  <p className="text-sm text-gray-500">Keep your profile up to date</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}