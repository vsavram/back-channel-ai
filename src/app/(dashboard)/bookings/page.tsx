"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { formatDate, formatTime, formatCurrency } from "@/lib/utils";
import Link from "next/link";

interface Booking {
  id: string;
  status: string;
  duration: number;
  scheduledAt: string;
  meetingLink?: string;
  notes?: string;
  createdAt: string;
  mentor: {
    profile: {
      firstName: string;
      lastName: string;
      profilePicture?: string;
    };
    mentorProfile: {
      company: string;
      jobTitle: string;
      hourlyRate: number;
    };
  };
  mentee: {
    profile: {
      firstName: string;
      lastName: string;
      profilePicture?: string;
    };
  };
  payment?: {
    amount: number;
    status: string;
  };
  review?: {
    rating: number;
    comment: string;
  };
}

export default function BookingsPage() {
  const { data: session } = useSession();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchBookings();
  }, [filter]);

  const fetchBookings = async () => {
    try {
      const params = filter !== "all" ? `?status=${filter.toUpperCase()}` : "";
      const response = await fetch(`/api/bookings${params}`);
      const data = await response.json();
      
      if (response.ok) {
        setBookings(data);
      }
    } catch (error) {
      console.error("Failed to fetch bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "ACCEPTED":
        return "bg-green-100 text-green-800";
      case "REJECTED":
        return "bg-red-100 text-red-800";
      case "COMPLETED":
        return "bg-blue-100 text-blue-800";
      case "CANCELLED":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PENDING":
        return (
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case "ACCEPTED":
        return (
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case "REJECTED":
        return (
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        );
      case "COMPLETED":
        return (
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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

  const handleAcceptBooking = async (bookingId: string) => {
    try {
      const response = await fetch(`/api/bookings/${bookingId}/accept`, {
        method: 'POST',
      });
  
      if (response.ok) {
        const result = await response.json();
        console.log(result.message);
        await fetchBookings(); // Refresh the list
      } else {
        const error = await response.json();
        console.error('Failed to accept booking:', error);
        alert('Failed to accept booking: ' + error.error);
      }
    } catch (error) {
      console.error('Error accepting booking:', error);
      alert('Error accepting booking. Please try again.');
    }
  };
  
  const handleRejectBooking = async (bookingId: string) => {
    const reason = prompt('Please provide a reason for rejecting this booking:');
    if (!reason) return;
  
    try {
      const response = await fetch(`/api/bookings/${bookingId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
  
      if (response.ok) {
        const result = await response.json();
        console.log(result.message);
        await fetchBookings(); // Refresh the list
      } else {
        const error = await response.json();
        console.error('Failed to reject booking:', error);
        alert('Failed to reject booking: ' + error.error);
      }
    } catch (error) {
      console.error('Error rejecting booking:', error);
      alert('Error rejecting booking. Please try again.');
    }
  };

  const isMentor = session?.user?.role === "MENTOR";

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
              <p className="text-gray-600">
                {isMentor ? "Manage your mentorship sessions" : "View your upcoming and past sessions"}
              </p>
            </div>

            {/* Filter Buttons */}
            <div className="mt-4 sm:mt-0 flex space-x-2">
              {["all", "pending", "accepted", "completed"].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    filter === status
                      ? "bg-blue-100 text-blue-700 border border-blue-300"
                      : "bg-white text-gray-600 border border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6">
          {bookings.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
              <p className="text-gray-600 mb-6">
                {filter === "all" 
                  ? "You don't have any bookings yet." 
                  : `No ${filter} bookings found.`}
              </p>
              {!isMentor && filter === "all" && (
                <Link
                  href="/search"
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Find a Mentor
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => {
                const otherUser = isMentor ? booking.mentee : booking.mentor;
                const amount = booking.payment?.amount || 
                  (booking.mentor.mentorProfile.hourlyRate * booking.duration / 60);

                return (
                  <div
                    key={booking.id}
                    className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-4">
                          <div className="flex-shrink-0">
                            {otherUser.profile.profilePicture ? (
                              <img
                                src={otherUser.profile.profilePicture}
                                alt={`${otherUser.profile.firstName} ${otherUser.profile.lastName}`}
                                className="w-12 h-12 rounded-full"
                              />
                            ) : (
                              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                                <span className="text-white font-semibold">
                                  {otherUser.profile.firstName[0]}{otherUser.profile.lastName[0]}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <h3 className="text-lg font-semibold text-gray-900">
                                {isMentor ? "Session with" : "Mentoring session with"} {otherUser.profile.firstName} {otherUser.profile.lastName}
                              </h3>
                              <span className={`inline-flex items-center space-x-1 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(booking.status)}`}>
                                {getStatusIcon(booking.status)}
                                <span>{booking.status.toLowerCase()}</span>
                              </span>
                            </div>

                            {isMentor ? (
                              <p className="text-sm text-gray-600">
                                Mentee session
                              </p>
                            ) : (
                              <p className="text-sm text-gray-600">
                                {booking.mentor.mentorProfile.jobTitle} at {booking.mentor.mentorProfile.company}
                              </p>
                            )}

                            <div className="mt-2 flex flex-wrap items-center space-x-4 text-sm text-gray-500">
                              <div className="flex items-center space-x-1">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <span>{formatDate(new Date(booking.scheduledAt))}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span>{formatTime(new Date(booking.scheduledAt))}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                <span>{booking.duration} minutes</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                </svg>
                                <span>{formatCurrency(amount)}</span>
                              </div>
                            </div>

                            {booking.notes && (
                              <div className="mt-3">
                                <p className="text-sm text-gray-600">
                                  <strong>Notes:</strong> {booking.notes}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 lg:mt-0 lg:ml-6 flex flex-col space-y-2">
                        {booking.status === "ACCEPTED" && isUpcoming(booking.scheduledAt) && booking.meetingLink && (
                          <a
                            href={booking.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 transition-colors"
                          >
                            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                            Join Meeting
                          </a>
                        )}

                        {booking.status === "PENDING" && isMentor && (
                          <div className="flex space-x-2">
                            <button onClick={() => handleAcceptBooking(booking.id)} className="px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 transition-colors">
                              Accept & Create Google Meet
                            </button>
                            <button onClick={() => handleRejectBooking(booking.id)} className="px-3 py-1 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 transition-colors">
                              Decline
                            </button>
                          </div>
                        )}

                        {booking.status === "COMPLETED" && !booking.review && !isMentor && (
                          <button className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700">
                            Leave Review
                          </button>
                        )}

                        <Link
                          href={`/bookings/${booking.id}`}
                          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-50 transition-colors"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}