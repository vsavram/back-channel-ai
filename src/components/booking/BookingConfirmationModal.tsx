// src/components/booking/BookingConfirmationModal.tsx

import React, { useState } from 'react';

interface MentorProfile {
  id: string;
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
}

interface BookingConfirmationModalProps {
  mentor: MentorProfile;
  selectedDate: Date;
  duration: number;
  onClose: () => void;
  onConfirm: (notes: string) => Promise<void>;
}

export default function BookingConfirmationModal({
  mentor,
  selectedDate,
  duration,
  onClose,
  onConfirm
}: BookingConfirmationModalProps) {
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const sessionFee = mentor.mentorProfile.hourlyRate;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await onConfirm(notes);
    } catch (error) {
      console.error('Booking confirmation error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Confirm Booking</h2>
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <div className="px-6 py-4 space-y-6">
            {/* Mentor Info */}
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                {mentor.profile.profilePicture ? (
                  <img
                    src={mentor.profile.profilePicture}
                    alt={`${mentor.profile.firstName} ${mentor.profile.lastName}`}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  `${mentor.profile.firstName[0]}${mentor.profile.lastName[0]}`
                )}
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">
                  {mentor.profile.firstName} {mentor.profile.lastName}
                </h3>
                <p className="text-sm text-gray-600">
                  {mentor.mentorProfile.jobTitle} at {mentor.mentorProfile.company}
                </p>
              </div>
            </div>

            {/* Session Details */}
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Date:</span>
                <span className="font-medium">
                  {selectedDate.toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Time:</span>
                <span className="font-medium">
                  {selectedDate.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Duration:</span>
                <span className="font-medium">{duration} minutes</span>
              </div>
              <div className="flex justify-between border-t pt-3">
                <span className="text-gray-600">Total:</span>
                <span className="font-semibold text-lg">${sessionFee.toFixed(2)}</span>
              </div>
            </div>

            {/* Session Notes */}
            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                Session Notes (Optional)
              </label>
              <textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share what you'd like to discuss, your background, specific questions, or goals for this session..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                maxLength={500}
              />
              <p className="text-xs text-gray-500 mt-1">
                Help your mentor prepare by sharing context about your goals and questions.
              </p>
            </div>

            {/* Important Note */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex">
                <svg className="w-5 h-5 text-blue-400 mt-0.5 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <h4 className="text-sm font-medium text-blue-900 mb-1">Real-time Availability</h4>
                  <p className="text-sm text-blue-800">
                    This time slot is available based on {mentor.profile.firstName}'s real-time calendar. 
                    You'll only be charged if they accept your request.
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 disabled:opacity-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sending Request...
                  </>
                ) : (
                  'Send Booking Request'
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}