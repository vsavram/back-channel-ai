// src/components/booking/EnhancedBookingCalendar.tsx
"use client";

import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Users, Video, AlertCircle, CheckCircle, Loader2, RefreshCw } from 'lucide-react';

interface AvailabilitySlot {
  start: string;
  end: string;
  available: boolean;
}

interface EnhancedBookingCalendarProps {
  mentorId: string;
  onSlotSelect: (date: Date, startTime: Date, endTime: Date) => void;
  selectedDuration: number; // in minutes
  className?: string;
}

export default function EnhancedBookingCalendar({
  mentorId,
  onSlotSelect,
  selectedDuration,
  className = ""
}: EnhancedBookingCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [availabilitySlots, setAvailabilitySlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<AvailabilitySlot | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch availability for a specific date
  const fetchAvailability = async (date: Date) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/calendar/availability?date=${date.toISOString()}&duration=${selectedDuration}&userId=${mentorId}`
      );
      const data = await response.json();
      
      if (data.success) {
        setAvailabilitySlots(data.slots || []);
      } else {
        console.error('Failed to fetch availability:', data.error);
        setError(data.error || 'Failed to fetch availability');
        setAvailabilitySlots([]);
      }
    } catch (error) {
      console.error('Error fetching availability:', error);
      setError('Failed to load availability. Please try again.');
      setAvailabilitySlots([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle date selection
  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
    fetchAvailability(date);
  };

  // Handle slot selection
  const handleSlotSelect = (slot: AvailabilitySlot) => {
    if (!slot.available) return;
    
    setSelectedSlot(slot);
    const startTime = new Date(slot.start);
    const endTime = new Date(slot.end);
    onSlotSelect(selectedDate, startTime, endTime);
  };

  // Generate date options (next 30 days, excluding weekends)
  const getDateOptions = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 0; i < 45; i++) { // Check more days to get 30 weekdays
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      // Skip weekends (optional - customize based on your needs)
      if (date.getDay() !== 0 && date.getDay() !== 6) {
        dates.push(date);
      }
      
      // Stop when we have 30 weekdays
      if (dates.length >= 30) break;
    }
    
    return dates;
  };

  // Initial load and when duration changes
  useEffect(() => {
    fetchAvailability(selectedDate);
  }, [mentorId, selectedDuration]);

  const dateOptions = getDateOptions();
  const availableSlots = availabilitySlots.filter(slot => slot.available);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Date Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          <Calendar className="w-4 h-4 inline mr-2" />
          Select Date
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-64 overflow-y-auto border rounded-lg p-3">
          {dateOptions.map((date) => (
            <button
              key={date.toISOString()}
              onClick={() => handleDateChange(date)}
              className={`p-3 text-sm rounded-lg border transition-colors ${
                selectedDate.toDateString() === date.toDateString()
                  ? 'bg-blue-100 border-blue-300 text-blue-700 ring-2 ring-blue-200'
                  : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'
              }`}
            >
              <div className="font-medium">
                {date.toLocaleDateString('en-US', { weekday: 'short' })}
              </div>
              <div className="text-xs">
                {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Time Slot Selection */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="block text-sm font-medium text-gray-700">
            <Clock className="w-4 h-4 inline mr-2" />
            Available Time Slots - {selectedDate.toLocaleDateString()}
          </label>
          
          <div className="flex items-center space-x-3">
            {!loading && availableSlots.length > 0 && (
              <span className="text-sm text-green-600">
                {availableSlots.length} slots available
              </span>
            )}
            
            <button
              onClick={() => fetchAvailability(selectedDate)}
              disabled={loading}
              className="flex items-center px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
              ) : (
                <RefreshCw className="w-3 h-3 mr-1" />
              )}
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <AlertCircle className="w-4 h-4 text-red-500 mr-2" />
              <span className="text-sm text-red-700">{error}</span>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12 bg-gray-50 rounded-lg">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600 mr-3" />
            <span className="text-gray-600">Loading availability...</span>
          </div>
        ) : availabilitySlots.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <AlertCircle className="w-8 h-8 mx-auto text-gray-400 mb-3" />
            <p className="text-gray-600 font-medium">No availability data found</p>
            <p className="text-sm text-gray-500 mt-1">
              This mentor may not have calendar integration set up yet
            </p>
          </div>
        ) : availableSlots.length === 0 && availabilitySlots.length > 0 ? (
          <div className="text-center py-12 bg-red-50 rounded-lg">
            <AlertCircle className="w-8 h-8 mx-auto text-red-400 mb-3" />
            <p className="text-red-600 font-medium">No available slots on this date</p>
            <p className="text-sm text-red-500 mt-1">Please try selecting a different date</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-80 overflow-y-auto border rounded-lg p-3">
            {availabilitySlots.map((slot, index) => (
              <button
                key={index}
                onClick={() => handleSlotSelect(slot)}
                disabled={!slot.available}
                className={`p-3 text-sm rounded-lg border transition-colors ${
                  !slot.available
                    ? 'bg-red-50 border-red-200 text-red-400 cursor-not-allowed opacity-60'
                    : selectedSlot === slot
                    ? 'bg-green-100 border-green-300 text-green-700 ring-2 ring-green-200'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-blue-50 hover:border-blue-300'
                }`}
              >
                <div className="font-medium">
                  {new Date(slot.start).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
                <div className="text-xs mt-1">
                  {slot.available ? (
                    <CheckCircle className="w-3 h-3 inline text-green-500" />
                  ) : (
                    <span className="text-red-500">Busy</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected Slot Summary */}
      {selectedSlot && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600 mr-3 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-green-900">Selected Time Slot</h4>
              <p className="text-sm text-green-800">
                {selectedDate.toLocaleDateString('en-US', { 
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })} at{' '}
                {new Date(selectedSlot.start).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}{' '}
                ({selectedDuration} minutes)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Calendar Integration Status */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <Video className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
          <div>
            <h4 className="font-medium text-blue-900 mb-1">Real-time Availability</h4>
            <p className="text-sm text-blue-800">
              This calendar shows the mentor's real-time availability based on their connected calendars.
              Times marked as "Busy" indicate existing appointments or meetings.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}