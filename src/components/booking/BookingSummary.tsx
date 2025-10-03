import { formatCurrency, formatDate, formatTime } from "@/lib/utils";
import Image from "next/image";

interface BookingSummaryProps {
  mentor: {
    id: string;
    profile: {
      firstName: string;
      lastName: string;
      profilePicture?: string;
    };
    mentorProfile: {
      hourlyRate: string | number;
      company: string;
      jobTitle: string;
    };
  };
  selectedDate: Date | null;
  selectedTime: string | null;
  duration: number;
  onConfirm: () => void;
  loading: boolean;
}

export function BookingSummary({
  mentor,
  selectedDate,
  selectedTime,
  duration,
  onConfirm,
  loading,
}: BookingSummaryProps) {
  const hourlyRate = Number(mentor.mentorProfile.hourlyRate);
  const sessionFee = (hourlyRate * duration) / 60;
  // Platform fee is calculated internally but not shown to user
  const total = sessionFee; // Show only the session fee as total

  const isValid = selectedDate && selectedTime;

  return (
    <div className="bg-white rounded-lg shadow p-6 sticky top-6">
      <h3 className="text-lg font-semibold mb-4">Booking Summary</h3>
      
      <div className="mb-6">
        <div className="flex items-center space-x-3 mb-4">
          {mentor.profile.profilePicture ? (
            <Image
              src={mentor.profile.profilePicture}
              alt={mentor.profile.firstName}
              width={48}
              height={48}
              className="rounded-full"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
              {mentor.profile.firstName[0]}{mentor.profile.lastName[0]}
            </div>
          )}
          <div>
            <p className="font-medium">
              {mentor.profile.firstName} {mentor.profile.lastName}
            </p>
            <p className="text-sm text-gray-600">
              {mentor.mentorProfile.jobTitle} at {mentor.mentorProfile.company}
            </p>
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Date:</span>
            <span className="font-medium">
              {selectedDate ? formatDate(selectedDate) : "Not selected"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Time:</span>
            <span className="font-medium">
              {selectedTime || "Not selected"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Duration:</span>
            <span className="font-medium">{duration} minutes</span>
          </div>
        </div>
      </div>

      <div className="border-t pt-4 mb-6">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between font-semibold text-base">
            <span>Total:</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
      </div>

      <button
        onClick={onConfirm}
        disabled={!isValid || loading}
        className={`w-full py-3 px-4 rounded-md font-medium transition-colors ${
          isValid && !loading
            ? "bg-blue-600 text-white hover:bg-blue-700"
            : "bg-gray-300 text-gray-500 cursor-not-allowed"
        }`}
      >
        {loading ? "Processing..." : "Send Booking Request"}
      </button>

      <p className="text-xs text-gray-500 mt-4 text-center">
        You won't be charged until the mentor accepts your booking
      </p>
    </div>
  );
}