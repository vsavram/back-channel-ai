"use client";

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

interface BookingDetails {
  id: string;
  status: string;
  duration: number;
  scheduledAt: string;
  meetingLink?: string;
  notes?: string;
  createdAt: string;
  mentor: {
    id: string;
    email: string;
    profile: {
      firstName: string;
      lastName: string;
      profilePicture?: string;
      bio?: string;
      location?: string;
      socialLinks?: Array<{ platform: string; url: string; username?: string }>;
    };
    mentorProfile: {
      company: string;
      jobTitle: string;
      industry: string;
      yearsExperience: number;
      hourlyRate: string | number;
      specialties: Array<{ name: string }>;
    };
  };
  mentee: {
    id: string;
    email: string;
    profile: {
      firstName: string;
      lastName: string;
      profilePicture?: string;
      bio?: string;
      location?: string;
    };
  };
  payment?: {
    amount: number;
    status: string;
  };
}

export default function BookingDetailsPage() {
  const { data: session } = useSession();
  const params = useParams();
  const router = useRouter();
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchBookingDetails();
    }
  }, [params.id]);

  const fetchBookingDetails = async () => {
    try {
      const response = await fetch(`/api/bookings/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setBooking(data);
      } else if (response.status === 404) {
        router.push('/bookings');
      }
    } catch (error) {
      console.error('Failed to fetch booking details:', error);
      router.push('/bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptBooking = async () => {
    setActionLoading(true);
    try {
      const response = await fetch(`/api/bookings/${params.id}/accept`, {
        method: 'POST',
      });

      if (response.ok) {
        await fetchBookingDetails();
        alert('Booking accepted! Google Meet link has been created and both parties have been notified.');
      } else {
        const error = await response.json();
        alert('Failed to accept booking: ' + error.error);
      }
    } catch (error) {
      console.error('Error accepting booking:', error);
      alert('Error accepting booking.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectBooking = async () => {
    const reason = prompt('Reason for declining (optional):');
    if (reason === null) return; // User cancelled

    setActionLoading(true);
    try {
      const response = await fetch(`/api/bookings/${params.id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });

      if (response.ok) {
        await fetchBookingDetails();
        alert('Booking declined. The time slot is now available again.');
      } else {
        const error = await response.json();
        alert('Failed to decline booking: ' + error.error);
      }
    } catch (error) {
      console.error('Error declining booking:', error);
      alert('Error declining booking.');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'ACCEPTED':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'REJECTED':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'CANCELLED':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'ACCEPTED':
        return (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'REJECTED':
        return (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        );
      case 'COMPLETED':
        return (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      default:
        return null;
    }
  };

  const isUpcoming = (scheduledAt: string) => {
    return new Date(scheduledAt) > new Date();
  };

  const isMentor = session?.user?.role === 'MENTOR';
  const isOwnBooking = booking && (
    (isMentor && booking.mentor.id === session?.user?.id) ||
    (!isMentor && booking.mentee.id === session?.user?.id)
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!booking || !isOwnBooking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Booking Not Found</h1>
          <p className="text-gray-600 mb-6">The booking you're looking for doesn't exist or you don't have permission to view it.</p>
          <Link href="/bookings" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
            Back to Bookings
          </Link>
        </div>
      </div>
    );
  }

  const otherPerson = isMentor ? booking.mentee : booking.mentor;
  const currentUserRole = isMentor ? 'Mentor' : 'Mentee';
  const otherPersonRole = isMentor ? 'Mentee' : 'Mentor';

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-6">
          <Link href="/bookings" className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4">
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Bookings
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Booking Details</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Status & Actions */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(booking.status)}
                  <div>
                    <h2 className="text-xl font-semibold">Session Status</h2>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(booking.status)}`}>
                      {booking.status.charAt(0) + booking.status.slice(1).toLowerCase()}
                    </span>
                  </div>
                </div>
                
                {/* Actions for mentor */}
                {isMentor && booking.status === 'PENDING' && (
                  <div className="flex space-x-3">
                    <button
                      onClick={handleAcceptBooking}
                      disabled={actionLoading}
                      className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50"
                    >
                      {actionLoading ? 'Processing...' : 'Accept & Create Meet'}
                    </button>
                    <button
                      onClick={handleRejectBooking}
                      disabled={actionLoading}
                      className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 disabled:opacity-50"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>

              {/* Meeting Link */}
              {booking.status === 'ACCEPTED' && booking.meetingLink && isUpcoming(booking.scheduledAt) && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-medium text-green-900 mb-2">Meeting Ready</h3>
                  <p className="text-green-800 text-sm mb-3">Your session is confirmed. Join when it's time!</p>
                  <a
                    href={booking.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Join Meeting
                  </a>
                </div>
              )}
            </div>

            {/* Session Details */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Session Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Date & Time</label>
                  <p className="text-gray-900">
                    {new Date(booking.scheduledAt).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                  <p className="text-gray-600">
                    {new Date(booking.scheduledAt).toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true
                    })}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Duration</label>
                  <p className="text-gray-900">{booking.duration} minutes</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Booking ID</label>
                  <p className="text-gray-900 font-mono text-sm">{booking.id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Created</label>
                  <p className="text-gray-900">
                    {new Date(booking.createdAt).toLocaleDateString('en-US')}
                  </p>
                </div>
              </div>

              {booking.notes && (
                <div className="mt-4 pt-4 border-t">
                  <label className="text-sm font-medium text-gray-500">Session Notes</label>
                  <p className="text-gray-900 mt-1">{booking.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar - Other Person's Profile */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-6">
              <h3 className="text-lg font-semibold mb-4">{otherPersonRole} Profile</h3>
              
              <div className="text-center mb-4">
                {otherPerson.profile.profilePicture ? (
                  <Image
                    src={otherPerson.profile.profilePicture}
                    alt={otherPerson.profile.firstName}
                    width={80}
                    height={80}
                    className="rounded-full mx-auto mb-3"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold text-xl mx-auto mb-3">
                    {otherPerson.profile.firstName[0]}{otherPerson.profile.lastName[0]}
                  </div>
                )}
                <h4 className="font-medium text-lg">
                  {otherPerson.profile.firstName} {otherPerson.profile.lastName}
                </h4>
                
                {isMentor ? (
                  // Show mentee info
                  <div className="text-sm text-gray-600 mt-2">
                    {otherPerson.profile.location && (
                      <p className="flex items-center justify-center">
                        <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {otherPerson.profile.location}
                      </p>
                    )}
                  </div>
                ) : (
                  // Show mentor info
                  <div className="text-sm text-gray-600 mt-2">
                    <p className="font-medium">{booking.mentor.mentorProfile.jobTitle}</p>
                    <p>{booking.mentor.mentorProfile.company}</p>
                    <p className="text-xs mt-1">{booking.mentor.mentorProfile.yearsExperience} years experience</p>
                  </div>
                )}
              </div>

              {!isMentor && (
                <div className="space-y-3 text-sm">
                  <div>
                    <label className="font-medium text-gray-700">Industry</label>
                    <p className="text-gray-600">{booking.mentor.mentorProfile.industry}</p>
                  </div>
                  
                  <div>
                    <label className="font-medium text-gray-700">Specialties</label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {booking.mentor.mentorProfile.specialties.slice(0, 6).map((specialty) => (
                        <span key={specialty.name} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                          {specialty.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {otherPerson.profile.bio && (
                <div className="mt-4 pt-4 border-t">
                  <label className="font-medium text-gray-700 text-sm">About</label>
                  <p className="text-gray-600 text-sm mt-1 line-clamp-4">{otherPerson.profile.bio}</p>
                </div>
              )}

              <div className="mt-6 pt-4 border-t">
                <Link href={isMentor ? `/mentees/${booking.mentee.id}` : `/mentors/${booking.mentor.id}`} className="w-full bg-blue-600 text-white text-center py-2 px-4 rounded-md hover:bg-blue-700 block">
                  View Full Profile
                </Link>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}