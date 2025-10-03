// src/app/(dashboard)/mentors/[id]/page.tsx
"use client";

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { Star, Users, DollarSign, Clock, Calendar, MessageCircle, MapPin, Building, Award } from 'lucide-react';
import EnhancedBookingCalendar from '@/components/booking/EnhancedBookingCalendar';
import BookingConfirmationModal from '@/components/booking/BookingConfirmationModal';

interface MentorProfile {
  id: string;
  profile: {
    firstName: string;
    lastName: string;
    bio: string;
    location: string;
    profilePicture?: string;
  };
  mentorProfile: {
    company: string;
    jobTitle: string;
    industry: string;
    yearsExperience: number;
    hourlyRate: number;
    acceptingBookings: boolean;
  };
  specialties: Array<{ name: string }>;
  rating?: number;
  totalSessions?: number;
}

interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  timezone: string;
}

export default function MentorProfilePage() {
  const { data: session } = useSession();
  const params = useParams();
  const router = useRouter();
  const mentorId = params.id as string;

  const [mentor, setMentor] = useState<MentorProfile | null>(null);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingSession, setBookingSession] = useState<string | null>(null);

  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedDateTime, setSelectedDateTime] = useState<Date | null>(null);
  const [selectedDuration, setSelectedDuration] = useState(30);
  const [useEnhancedBooking, setUseEnhancedBooking] = useState(true); // Toggle between old/new booking

  useEffect(() => {
    if (mentorId) {
      fetchMentorProfile();
      fetchTimeSlots();
    }
  }, [mentorId]);

  const fetchMentorProfile = async () => {
    try {
      const response = await fetch(`/api/mentors/${mentorId}`);
      if (response.ok) {
        const data = await response.json();
        setMentor(data);
      } else {
        console.error('Failed to fetch mentor profile');
      }
    } catch (error) {
      console.error('Error fetching mentor profile:', error);
    }
  };

  const fetchTimeSlots = async () => {
    try {
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + 14); // Next 2 weeks

      const response = await fetch(
        `/api/mentors/${mentorId}/time-slots?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`
      );
      if (response.ok) {
        const data = await response.json();
        setTimeSlots(data);
      }
    } catch (error) {
      console.error('Error fetching time slots:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookSession = async (timeSlotId?: string, duration: number = selectedDuration) => {
    if (!session?.user || session.user.role !== 'MENTEE') {
      alert('Please log in as a mentee to book sessions');
      return;
    }

    // For enhanced booking, use selectedDateTime
    if (useEnhancedBooking && selectedDateTime) {
      setShowBookingModal(true);
      return;
    }

    // For legacy booking, use timeSlotId
    if (!useEnhancedBooking && timeSlotId) {
      setBookingSession(timeSlotId);
      try {
        const response = await fetch('/api/bookings/request', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            mentorId,
            timeSlotId,
            duration,
            notes: `Booking session with ${mentor?.profile.firstName} ${mentor?.profile.lastName}`,
          }),
        });

        if (response.ok) {
          alert('Booking request sent! The mentor will be notified.');
          router.push('/bookings');
        } else {
          const error = await response.json();
          alert(error.error || 'Failed to book session');
        }
      } catch (error) {
        console.error('Booking error:', error);
        alert('Failed to book session');
      } finally {
        setBookingSession(null);
      }
    }
  };

  const handleEnhancedBookingSubmit = async (notes: string) => {
    if (!selectedDateTime || !mentor) return;

    try {
      const response = await fetch('/api/bookings/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mentorId,
          scheduledAt: selectedDateTime.toISOString(),
          duration: selectedDuration,
          notes: notes || `Booking session with ${mentor.profile.firstName} ${mentor.profile.lastName}`,
        }),
      });

      if (response.ok) {
        setShowBookingModal(false);
        setSelectedDateTime(null);
        alert('Booking request sent! The mentor will be notified.');
        router.push('/bookings');
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to book session');
      }
    } catch (error) {
      console.error('Booking error:', error);
      alert('Failed to book session');
    }
  };
  
  const sendMessage = async () => {
    if (!mentor) return;
    router.push(`/messages?userId=${mentorId}&userName=${mentor.profile.firstName} ${mentor.profile.lastName}`);
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Loading mentor profile...</p>
      </div>
    );
  }

  if (!mentor) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Mentor not found</p>
      </div>
    );
  }

  // Group time slots by date
  const groupedTimeSlots = timeSlots.reduce((acc, slot) => {
    const date = new Date(slot.startTime).toDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(slot);
    return acc;
  }, {} as Record<string, TimeSlot[]>);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-8 text-white">
          <div className="flex items-start space-x-6">
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold">
              {mentor.profile.profilePicture ? (
                <img
                  src={mentor.profile.profilePicture}
                  alt={`${mentor.profile.firstName} ${mentor.profile.lastName}`}
                  className="w-24 h-24 rounded-full object-cover"
                />
              ) : (
                `${mentor.profile.firstName[0]}${mentor.profile.lastName[0]}`
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-2">
                {mentor.profile.firstName} {mentor.profile.lastName}
              </h1>
              <p className="text-blue-100 text-lg mb-3">{mentor.mentorProfile.jobTitle}</p>
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-1">
                  <Building className="w-4 h-4" />
                  <span>{mentor.mentorProfile.company}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Award className="w-4 h-4" />
                  <span>{mentor.mentorProfile.yearsExperience} years experience</span>
                </div>
                <div className="flex items-center space-x-1">
                  <DollarSign className="w-4 h-4" />
                  <span>${mentor.mentorProfile.hourlyRate}/hour</span>
                </div>
              </div>
              {mentor.profile.location && (
                <div className="flex items-center space-x-1 text-blue-100 text-sm mt-2">
                  <MapPin className="w-4 h-4" />
                  <span>{mentor.profile.location}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Bio */}
          {mentor.profile.bio && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">About</h3>
              <p className="text-gray-600">{mentor.profile.bio}</p>
            </div>
          )}

          {/* Expertise */}
          {mentor.specialties.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Expertise</h3>
              <div className="flex flex-wrap gap-2">
                {mentor.specialties.map((specialty, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                  >
                    {specialty.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Booking Status */}
          <div className="mb-6">
            <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${
              mentor.mentorProfile.acceptingBookings
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}>
              <div className={`w-2 h-2 rounded-full ${
                mentor.mentorProfile.acceptingBookings ? 'bg-green-500' : 'bg-red-500'
              }`} />
              <span>
                {mentor.mentorProfile.acceptingBookings ? 'Accepting bookings' : 'Not accepting bookings'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Available Time Slots */}
      {mentor.mentorProfile.acceptingBookings && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Time Slots</h3>
          
          {Object.keys(groupedTimeSlots).length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No available time slots in the next 2 weeks.</p>
              <p className="text-sm">Check back later or send a message to the mentor.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(groupedTimeSlots)
                .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
                .map(([date, slots]) => (
                  <div key={date}>
                    <h4 className="font-medium text-gray-900 mb-3">
                      {new Date(date).toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {slots
                        .filter(slot => slot.isAvailable)
                        .map((slot) => (
                          <button
                            key={slot.id}
                            onClick={() => handleBookSession(slot.id)}
                            disabled={bookingSession === slot.id}
                            className="p-3 border rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-colors text-left disabled:opacity-50"
                          >
                            <div className="flex items-center space-x-2 text-sm">
                              <Clock className="w-4 h-4 text-gray-500" />
                              <span>
                                {new Date(slot.startTime).toLocaleTimeString('en-US', {
                                  hour: 'numeric',
                                  minute: '2-digit',
                                  hour12: true
                                })}
                                {' - '}
                                {new Date(slot.endTime).toLocaleTimeString('en-US', {
                                  hour: 'numeric',
                                  minute: '2-digit',
                                  hour12: true
                                })}
                              </span>
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              {slot.timezone}
                            </div>
                          </button>
                        ))}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Ready to connect?</h3>
            <p className="text-gray-600 text-sm">
              {mentor.mentorProfile.acceptingBookings 
                ? 'Book a session or send a message to get started'
                : 'Send a message to inquire about availability'
              }
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={sendMessage}
              className="flex items-center space-x-2 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Message</span>
            </button>
            {mentor.mentorProfile.acceptingBookings && timeSlots.some(slot => slot.isAvailable) && (
              <button
                onClick={() => {
                  const firstAvailableSlot = timeSlots.find(slot => slot.isAvailable);
                  if (firstAvailableSlot) {
                    handleBookSession(firstAvailableSlot.id);
                  }
                }}
                className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Session</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}