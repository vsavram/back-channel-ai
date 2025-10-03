"use client";

import Link from 'next/link';

export default function BookingCancelPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12">
      <div className="max-w-md w-full mx-4">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          {/* Cancel Icon */}
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Booking Cancelled
          </h1>

          <p className="text-gray-600 mb-6">
            Your booking has been cancelled. No charges were made to your account.
          </p>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h4 className="font-medium text-blue-900 mb-2">Why was my booking cancelled?</h4>
            <ul className="text-blue-800 text-sm space-y-1 text-left">
              <li>• You cancelled the payment process</li>
              <li>• Payment could not be processed</li>
              <li>• Session was no longer available</li>
              <li>• Technical issue occurred</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Link
              href="/search"
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 transition-colors block"
            >
              Find Another Mentor
            </Link>
            
            <Link
              href="/bookings"
              className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-md hover:bg-gray-200 transition-colors block"
            >
              View My Bookings
            </Link>

            <Link
              href="/help"
              className="w-full text-blue-600 py-2 px-4 rounded-md hover:bg-blue-50 transition-colors block text-sm"
            >
              Need Help? Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}