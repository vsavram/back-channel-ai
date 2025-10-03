// src/components/dashboard/WelcomeBanner.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

interface WelcomeBannerProps {
  isNewUser?: boolean;
  setupComplete?: boolean;
  profileComplete?: number; // percentage of profile completion
}

export function WelcomeBanner({ isNewUser, setupComplete, profileComplete = 0 }: WelcomeBannerProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const isMentor = session?.user?.role === "MENTOR";
  const firstName = session?.user?.name?.split(" ")[0] || "there";

  // Show different messages based on user state
  const getWelcomeContent = () => {
    if (setupComplete) {
      return {
        title: `🎉 Welcome to BackChannel, ${firstName}!`,
        message: isMentor 
          ? "Your mentor profile is now live! Mentees can discover and book sessions with you."
          : "You're all set! Start browsing mentors and book your first session.",
        action: isMentor ? "View My Profile" : "Find Mentors",
        actionLink: isMentor ? "/profile" : "/mentors",
        color: "green"
      };
    }

    if (isNewUser || profileComplete < 50) {
      return {
        title: `Welcome ${firstName}! Let's get you started 👋`,
        message: isMentor 
          ? "Complete your mentor profile to start receiving booking requests from mentees."
          : "Complete your profile to get better mentor recommendations and improve your chances of connecting.",
        action: "Complete Profile",
        actionLink: "/profile/setup",
        color: "blue"
      };
    }

    if (profileComplete < 80) {
      return {
        title: `Almost there, ${firstName}! 🚀`,
        message: `Your profile is ${profileComplete}% complete. A few more details will help you ${isMentor ? 'attract more mentees' : 'find better mentors'}.`,
        action: "Finish Profile",
        actionLink: "/profile",
        color: "yellow"
      };
    }

    return null;
  };

  const content = getWelcomeContent();
  if (!content) return null;

  const colorClasses = {
    green: {
      bg: "bg-green-50",
      border: "border-green-200",
      text: "text-green-800",
      button: "bg-green-600 hover:bg-green-700",
      icon: "text-green-400"
    },
    blue: {
      bg: "bg-blue-50",
      border: "border-blue-200", 
      text: "text-blue-800",
      button: "bg-blue-600 hover:bg-blue-700",
      icon: "text-blue-400"
    },
    yellow: {
      bg: "bg-yellow-50",
      border: "border-yellow-200",
      text: "text-yellow-800", 
      button: "bg-yellow-600 hover:bg-yellow-700",
      icon: "text-yellow-400"
    }
  };

  const colors = colorClasses[content.color];

  return (
    <div className={`${colors.bg} ${colors.border} border rounded-lg p-6 mb-6`}>
      <div className="flex items-start justify-between">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className={`h-6 w-6 ${colors.icon}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="ml-3 flex-1">
            <h3 className={`text-lg font-medium ${colors.text}`}>
              {content.title}
            </h3>
            <p className={`mt-2 text-sm ${colors.text}`}>
              {content.message}
            </p>
            <div className="mt-4 flex items-center space-x-4">
              <button
                onClick={() => router.push(content.actionLink)}
                className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white ${colors.button} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
              >
                {content.action}
                <svg className="ml-2 -mr-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              
              {profileComplete > 0 && profileComplete < 100 && (
                <div className="flex items-center text-sm">
                  <div className="w-24 bg-white rounded-full h-2 mr-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${profileComplete}%` }}
                    />
                  </div>
                  <span className={colors.text}>{profileComplete}%</span>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <button
          onClick={() => setDismissed(true)}
          className={`flex-shrink-0 ml-4 inline-flex text-sm ${colors.text} hover:opacity-75`}
        >
          <span className="sr-only">Dismiss</span>
          <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  );
}