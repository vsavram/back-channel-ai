export interface User {
    id: string;
    email: string;
    role: "MENTEE" | "MENTOR" | "ADMIN";
    createdAt: Date;
    updatedAt: Date;
    profile?: Profile;
    mentorProfile?: MentorProfile;
  }
  
  export interface Profile {
    id: string;
    userId: string;
    firstName: string;
    lastName: string;
    profilePicture?: string;
    bio?: string;
    location?: string;
    linkedin?: string;
    createdAt: Date;
    updatedAt: Date;
    experiences: Experience[];
    interests: Interest[];
  }
  
  export interface MentorProfile {
    id: string;
    userId: string;
    company: string;
    jobTitle: string;
    industry: string;
    yearsExperience: number;
    hourlyRate: number;
    currency: string;
    acceptingBookings: boolean;
    createdAt: Date;
    updatedAt: Date;
    availabilities: Availability[];
    specialties: Specialty[];
  }
  
  export interface Experience {
    id: string;
    profileId: string;
    company: string;
    title: string;
    startDate: Date;
    endDate?: Date;
    description?: string;
    isCurrent: boolean;
  }
  
  export interface Interest {
    id: string;
    profileId: string;
    name: string;
  }
  
  export interface Specialty {
    id: string;
    mentorProfileId: string;
    name: string;
  }
  
  export interface Availability {
    id: string;
    mentorProfileId: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    timezone: string;
  }
  
  export interface Booking {
    id: string;
    menteeId: string;
    mentorId: string;
    status: "PENDING" | "ACCEPTED" | "REJECTED" | "COMPLETED" | "CANCELLED";
    duration: number;
    scheduledAt: Date;
    meetingLink?: string;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
    mentee: User;
    mentor: User;
    payment?: Payment;
    review?: Review;
  }
  
  export interface Payment {
    id: string;
    bookingId: string;
    userId: string;
    amount: number;
    currency: string;
    stripePaymentId: string;
    stripePaymentIntent?: string;
    status: string;
    createdAt: Date;
  }
  
  export interface Review {
    id: string;
    bookingId: string;
    userId: string;
    rating: number;
    comment?: string;
    createdAt: Date;
  }