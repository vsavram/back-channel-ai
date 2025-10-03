"use client";

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

interface BookingData {
  id: string;
  scheduledAt: string;
  duration: number;
  mentor: {
    profile: {
      firstName: string;
      lastName: string;
    };
  };
  meetingLink?: string;
}

export default function BookingSuccessPage() {
  const params = useParams();
  const [booking, setBooking] = useState<BookingData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookingDetails();
  }, [params.id]);

  const fetchBookingDetails = async () => {
    try {
      const response = await fetch(`/api/bookings/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setBooking(data);
      }
    } catch (error) {
      console.error('Failed to fetch booking details:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12">
      <div className="max-w-md w-full mx-4">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          {/* Success Icon */}
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Booking Confirmed!
          </h1>

          {booking ? (
            <div className="space-y-4 mb-6">
              <p className="text-gray-600">
                Your session with <strong>{booking.mentor.profile.firstName} {booking.mentor.profile.lastName}</strong> has been confirmed.
              </p>
              
              <div className="bg-gray-50 rounded-lg p-4 text-left">
                <h3 className="font-medium text-gray-900 mb-2">Session Details</h3>
                <div className="space-y-1 text-sm text-gray-600">
                  <p>
                    <strong>Date:</strong> {new Date(booking.scheduledAt).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                  <p>
                    <strong>Time:</strong> {new Date(booking.scheduledAt).toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true
                    })}
                  </p>
                  <p>
                    <strong>Duration:</strong> {booking.duration} minutes
                  </p>
                </div>
              </div>

              {booking.meetingLink && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">Meeting Ready</h4>
                  <p className="text-blue-800 text-sm mb-3">
                    Your Google Meet link has been created. You'll receive email confirmations shortly.
                  </p>
                  <a
                    href={booking.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Join Meeting
                  </a>
                </div>
              )}

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-medium text-green-900 mb-2">What's Next?</h4>
                <ul className="text-green-800 text-sm space-y-1 text-left">
                  <li>• You'll receive email confirmations</li>
                  <li>• We'll send reminders 24 hours before</li>
                  <li>• Use the meeting link when it's time</li>
                  <li>• Check your bookings dashboard anytime</li>
                </ul>
              </div>
            </div>
          ) : (
            <p className="text-gray-600 mb-6">
              Your booking has been confirmed successfully!
            </p>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            <Link
              href="/bookings"
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 transition-colors block"
            >
              View My Bookings
            </Link>
            
            <Link
              href="/search"
              className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-md hover:bg-gray-200 transition-colors block"
            >
              Book Another Session
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}