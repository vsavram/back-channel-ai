// src/types/next-auth.d.ts
import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      role: "MENTEE" | "MENTOR" | "ADMIN";
      isNewUser?: boolean;
    };
  }

  interface User {
    id: string;
    email: string;
    role: "MENTEE" | "MENTOR" | "ADMIN";
    name: string;
    isNewUser?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: "MENTEE" | "MENTOR" | "ADMIN";
    isNewUser?: boolean;
    onboardingCompleted?: boolean;
  }
}

// src/types/profile.ts - ENHANCED PROFILE TYPES
export interface ProfileData {
  // Basic Information
  firstName: string;
  lastName: string;
  bio: string;
  location: string;
  dateOfBirth?: string;
  phoneNumber?: string;
  linkedin?: string;
  
  // Professional Information (Mentor)
  company?: string;
  jobTitle?: string;
  industry?: string;
  yearsExperience?: number;
  hourlyRate?: number;
  acceptingBookings?: boolean;
  
  // Skills and Interests
  specialties: string[];
  interests: string[];
  goals?: string[]; // For mentees
  
  // Additional Information
  experiences?: Experience[];
  education?: Education[];
  socialLinks?: SocialLink[];
  
  // System fields
  onboardingCompleted?: boolean;
}

export interface Experience {
  id?: string;
  company: string;
  jobTitle: string;
  startDate: string;
  endDate?: string;
  description: string;
  current: boolean;
}

export interface Education {
  id?: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

export interface SocialLink {
  id?: string;
  platform: string;
  url: string;
}

export interface DashboardStats {
  profileCompletion: number;
  totalBookings: number;
  upcomingBookings: number;
  completedBookings: number;
  totalEarnings?: number; // Mentor only
}

export interface BookingData {
  id: string;
  scheduledAt: string;
  duration: number;
  status: 'PENDING' | 'ACCEPTED' | 'COMPLETED' | 'CANCELLED';
  totalAmount: number;
  mentor: {
    profile: {
      firstName: string;
      lastName: string;
    };
  };
  mentee: {
    profile: {
      firstName: string;
      lastName: string;
    };
  };
}