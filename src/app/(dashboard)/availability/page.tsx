// src/app/(dashboard)/availability/page.tsx
"use client";

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  timezone: string;
  isAvailable: boolean;
}

interface BookingInfo {
  id: string;
  scheduledAt: string;
  duration: number;
  mentee: {
    profile: {
      firstName: string;
      lastName: string;
    };
  };
  status: string;
}

export default function EnhancedAvailabilityPage() {
  const { data: session } = useSession();
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [upcomingBookings, setUpcomingBookings] = useState<BookingInfo[]>([]);
  const [completedBookingsCount, setCompletedBookingsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [activeTab, setActiveTab] = useState<'create' | 'manage'>('create');
  
  // Unified slot creation form
  const [isRecurring, setIsRecurring] = useState(false);
  const [slotForm, setSlotForm] = useState({
    date: '',
    startTime: '09:00',
    endTime: '10:00',
    timezone: 'America/New_York',
    // Recurring options
    selectedDays: [] as number[],
    endDate: '',
    weeksCount: 4,
    useEndDate: false
  });

  // Recommended time slots (ending in :00, :15, :30, :45)
  const recommendedTimes = [
    '09:00', '09:15', '09:30', '09:45',
    '10:00', '10:15', '10:30', '10:45',
    '11:00', '11:15', '11:30', '11:45',
    '12:00', '12:15', '12:30', '12:45',
    '13:00', '13:15', '13:30', '13:45',
    '14:00', '14:15', '14:30', '14:45',
    '15:00', '15:15', '15:30', '15:45',
    '16:00', '16:15', '16:30', '16:45',
    '17:00', '17:15', '17:30', '17:45',
    '18:00', '18:15', '18:30', '18:45',
    '19:00', '19:15', '19:30', '19:45',
    '20:00', '20:15', '20:30', '20:45'
  ];

  const days = [
    { name: 'Sunday', value: 0 },
    { name: 'Monday', value: 1 },
    { name: 'Tuesday', value: 2 },
    { name: 'Wednesday', value: 3 },
    { name: 'Thursday', value: 4 },
    { name: 'Friday', value: 5 },
    { name: 'Saturday', value: 6 }
  ];

  useEffect(() => {
    if (session?.user?.role === 'MENTOR') {
      fetchTimeSlots();
      fetchBookings();
    }
  }, [session]);

  useEffect(() => {
    // Set default date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setSlotForm(prev => ({
      ...prev,
      date: tomorrow.toISOString().split('T')[0]
    }));
  }, []);

  const fetchTimeSlots = async () => {
    try {
      const response = await fetch('/api/mentors/time-slots?includeBooked=true');
      if (response.ok) {
        const data = await response.json();
        setTimeSlots(data);
      }
    } catch (error) {
      console.error('Failed to fetch time slots:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      // Get upcoming bookings
      const upcomingResponse = await fetch('/api/bookings?status=ACCEPTED');
      if (upcomingResponse.ok) {
        const upcomingData = await upcomingResponse.json();
        const upcoming = upcomingData.filter((booking: BookingInfo) => 
          new Date(booking.scheduledAt) > new Date()
        );
        setUpcomingBookings(upcoming);
      }

      // Get completed bookings count
      const completedResponse = await fetch('/api/bookings?status=COMPLETED');
      if (completedResponse.ok) {
        const completedData = await completedResponse.json();
        setCompletedBookingsCount(completedData.length);
      }
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    }
  };

  // Fixed bulk slot generation
  const generateSlots = () => {
    if (!isRecurring) {
      // Single slot
      if (!slotForm.date || !slotForm.startTime || !slotForm.endTime) {
        return [];
      }
      
      return [{
        startTime: `${slotForm.date}T${slotForm.startTime}`,
        endTime: `${slotForm.date}T${slotForm.endTime}`,
        timezone: slotForm.timezone
      }];
    }

    // Recurring slots
    if (slotForm.selectedDays.length === 0 || !slotForm.date) {
      return [];
    }

    const slots: any[] = [];
    const startDate = new Date(slotForm.date);
    let currentDate = new Date(startDate);
    let daysGenerated = 0;
    const maxDays = slotForm.useEndDate ? 365 : slotForm.weeksCount * 7; // Safety limit
    
    while (daysGenerated < maxDays) {
      // Check end date condition
      if (slotForm.useEndDate && slotForm.endDate) {
        const endDate = new Date(slotForm.endDate);
        if (currentDate > endDate) break;
      }
      
      // Check week count condition
      if (!slotForm.useEndDate) {
        const weeksPassed = Math.floor(daysGenerated / 7);
        if (weeksPassed >= slotForm.weeksCount) break;
      }
      
      // Check if current day is in selected days
      if (slotForm.selectedDays.includes(currentDate.getDay())) {
        const startDateTime = new Date(currentDate);
        const [startHour, startMinute] = slotForm.startTime.split(':');
        startDateTime.setHours(parseInt(startHour), parseInt(startMinute), 0, 0);
        
        const endDateTime = new Date(currentDate);
        const [endHour, endMinute] = slotForm.endTime.split(':');
        endDateTime.setHours(parseInt(endHour), parseInt(endMinute), 0, 0);
        
        slots.push({
          startTime: startDateTime.toISOString(),
          endTime: endDateTime.toISOString(),
          timezone: slotForm.timezone
        });
      }
      
      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1);
      daysGenerated++;
    }
    
    return slots;
  };

  const createSlots = async () => {
    const slots = generateSlots();
    
    if (slots.length === 0) {
      alert('Please fill in all required fields');
      return;
    }

    if (isRecurring) {
      const confirmed = confirm(`This will create ${slots.length} time slots. Continue?`);
      if (!confirmed) return;
    }

    setCreating(true);
    try {
      const response = await fetch('/api/mentors/time-slots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timeSlots: slots }),
      });

      if (response.ok) {
        await fetchTimeSlots();
        await fetchBookings();
        alert(`Successfully created ${slots.length} time slot${slots.length > 1 ? 's' : ''}!`);
        // Reset form
        if (isRecurring) {
          setSlotForm(prev => ({
            ...prev,
            selectedDays: []
          }));
        }
      } else {
        alert('Failed to create time slots');
      }
    } catch (error) {
      console.error('Failed to create slots:', error);
      alert('Failed to create time slots');
    } finally {
      setCreating(false);
    }
  };

  const deleteTimeSlot = async (timeSlotId: string) => {
    if (!confirm('Are you sure you want to delete this time slot?')) return;

    try {
      const response = await fetch('/api/mentors/time-slots', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timeSlotId }),
      });

      if (response.ok) {
        await fetchTimeSlots();
        await fetchBookings();
      } else {
        alert('Failed to delete time slot');
      }
    } catch (error) {
      console.error('Failed to delete time slot:', error);
      alert('Failed to delete time slot');
    }
  };

  const toggleDaySelection = (dayValue: number) => {
    setSlotForm(prev => ({
      ...prev,
      selectedDays: prev.selectedDays.includes(dayValue)
        ? prev.selectedDays.filter(d => d !== dayValue)
        : [...prev.selectedDays, dayValue].sort()
    }));
  };

  const getSlotStats = () => {
    const now = new Date();
    const available = timeSlots.filter(slot => 
      slot.isAvailable && new Date(slot.startTime) > now
    ).length;
    const completed = completedBookingsCount;
    const upcoming = upcomingBookings.length;
    
    return { available, completed, upcoming };
  };

  if (session?.user?.role !== 'MENTOR') {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Access denied. Mentor role required.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Loading availability...</p>
      </div>
    );
  }

  const stats = getSlotStats();
  const previewSlots = generateSlots();

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Manage Availability</h1>
          <button
            onClick={() => {
              fetchTimeSlots();
              fetchBookings();
            }}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Refresh</span>
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <p className="text-sm text-green-600">Available Slots</p>
                <p className="text-2xl font-bold text-green-900">{stats.available}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <p className="text-sm text-blue-600">Completed</p>
                <p className="text-2xl font-bold text-blue-900">{stats.completed}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-orange-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <svg className="w-5 h-5 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <div>
                <p className="text-sm text-orange-600">Upcoming</p>
                <p className="text-2xl font-bold text-orange-900">{stats.upcoming}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Available Slots and Upcoming Bookings Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Available Slots */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Available Slots ({stats.available})
          </h3>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {timeSlots
              .filter(slot => slot.isAvailable && new Date(slot.startTime) > new Date())
              .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
              .slice(0, 10)
              .map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {new Date(slot.startTime).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                    <p className="text-sm text-gray-600">
                      {new Date(slot.startTime).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true
                      })} - {new Date(slot.endTime).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true
                      })}
                    </p>
                  </div>
                  <div className="text-green-600">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
              ))}
            {stats.available === 0 && (
              <div className="text-center py-8 text-gray-500">
                <svg className="w-8 h-8 mx-auto mb-2 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm">No available slots</p>
              </div>
            )}
            {stats.available > 10 && (
              <p className="text-center text-sm text-gray-500 pt-2">
                Showing first 10 of {stats.available} available slots
              </p>
            )}
          </div>
        </div>

        {/* Upcoming Bookings */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Upcoming Bookings ({stats.upcoming})
          </h3>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {upcomingBookings
              .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
              .slice(0, 10)
              .map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {booking.mentee.profile.firstName} {booking.mentee.profile.lastName}
                    </p>
                    <p className="text-sm text-gray-600">
                      {new Date(booking.scheduledAt).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric'
                      })} • {new Date(booking.scheduledAt).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true
                      })} • {booking.duration}min
                    </p>
                  </div>
                  <div className="text-orange-600">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                </div>
              ))}
            {stats.upcoming === 0 && (
              <div className="text-center py-8 text-gray-500">
                <svg className="w-8 h-8 mx-auto mb-2 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="text-sm">No upcoming bookings</p>
              </div>
            )}
            {stats.upcoming > 10 && (
              <p className="text-center text-sm text-gray-500 pt-2">
                Showing next 10 of {stats.upcoming} upcoming bookings
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Main Panel with Tabs */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'create', label: 'Create Slots', icon: () => (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              )},
              { id: 'manage', label: 'Manage Slots', icon: () => (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              )}
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as any)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Create Slots Tab */}
          {activeTab === 'create' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold">Create Time Slots</h3>
                <p className="text-gray-600">Add single or recurring availability slots.</p>
              </div>

              {/* Recurring Toggle */}
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="recurring"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="recurring" className="font-medium text-gray-700">
                  Create recurring slots
                </label>
              </div>

              {/* Basic Settings */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {isRecurring ? 'Start Date' : 'Date'}
                  </label>
                  <input
                    type="date"
                    value={slotForm.date}
                    onChange={(e) => setSlotForm({ ...slotForm, date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Time
                  </label>
                  <select
                    value={slotForm.startTime}
                    onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {recommendedTimes.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Time
                  </label>
                  <select
                    value={slotForm.endTime}
                    onChange={(e) => setSlotForm({ ...slotForm, endTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {recommendedTimes.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Timezone
                  </label>
                  <select
                    value={slotForm.timezone}
                    onChange={(e) => setSlotForm({ ...slotForm, timezone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="America/New_York">Eastern Time</option>
                    <option value="America/Chicago">Central Time</option>
                    <option value="America/Denver">Mountain Time</option>
                    <option value="America/Los_Angeles">Pacific Time</option>
                  </select>
                </div>
              </div>

              {/* Recurring Options */}
              {isRecurring && (
                <div className="space-y-4 bg-blue-50 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900">Recurring Options</h4>
                  
                  {/* Day Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Select Days of the Week
                    </label>
                    <div className="grid grid-cols-7 gap-2">
                      {days.map((day) => (
                        <button
                          key={day.value}
                          type="button"
                          onClick={() => toggleDaySelection(day.value)}
                          className={`p-3 rounded-lg text-sm font-medium transition-colors ${
                            slotForm.selectedDays.includes(day.value)
                              ? 'bg-blue-600 text-white'
                              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                          }`}
                        >
                          {day.name.slice(0, 3)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* End Condition */}
                  <div className="space-y-3">
                    <div className="flex items-center space-x-4">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          checked={!slotForm.useEndDate}
                          onChange={() => setSlotForm({ ...slotForm, useEndDate: false })}
                          className="mr-2"
                        />
                        <span className="text-sm">For a specific number of weeks</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          checked={slotForm.useEndDate}
                          onChange={() => setSlotForm({ ...slotForm, useEndDate: true })}
                          className="mr-2"
                        />
                        <span className="text-sm">Until an end date</span>
                      </label>
                    </div>

                    {!slotForm.useEndDate ? (
                      <div className="w-32">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Number of Weeks
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="12"
                          value={slotForm.weeksCount}
                          onChange={(e) => setSlotForm({ ...slotForm, weeksCount: parseInt(e.target.value) || 1 })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    ) : (
                      <div className="w-48">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          End Date
                        </label>
                        <input
                          type="date"
                          value={slotForm.endDate}
                          onChange={(e) => setSlotForm({ ...slotForm, endDate: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Preview */}
              {((isRecurring && slotForm.selectedDays.length > 0) || (!isRecurring && slotForm.date)) && (
                <div className="bg-green-50 rounded-lg p-4">
                  <h4 className="font-medium text-green-900 mb-2">Preview</h4>
                  {!isRecurring ? (
                    <p className="text-green-800 text-sm">
                      Will create 1 slot on{' '}
                      {new Date(slotForm.date).toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        month: 'long', 
                        day: 'numeric' 
                      })}{' '}
                      from {slotForm.startTime} to {slotForm.endTime}
                    </p>
                  ) : (
                    <div className="text-green-800 text-sm space-y-1">
                      <p>
                        Will create slots on{' '}
                        {slotForm.selectedDays.map(d => days.find(day => day.value === d)?.name).join(', ')}{' '}
                        from {slotForm.startTime} to {slotForm.endTime}
                      </p>
                      <p>
                        {slotForm.useEndDate 
                          ? `From ${slotForm.date} until ${slotForm.endDate || 'end date'}` 
                          : `For ${slotForm.weeksCount} weeks starting ${slotForm.date}`
                        }
                      </p>
                      <p className="font-medium">
                        Estimated slots: {previewSlots.length}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Create Button */}
              <div className="flex items-center space-x-4">
                <button
                  onClick={createSlots}
                  disabled={creating || previewSlots.length === 0}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {creating ? 'Creating...' : `Create ${previewSlots.length} Slot${previewSlots.length !== 1 ? 's' : ''}`}
                </button>
                
                {previewSlots.length > 0 && (
                  <span className="text-sm text-gray-600">
                    Ready to create {previewSlots.length} time slot{previewSlots.length !== 1 ? 's' : ''}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Manage Slots Tab */}
          {activeTab === 'manage' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Manage Time Slots ({timeSlots.length})</h3>
              
              {timeSlots.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p>No time slots created yet.</p>
                  <p className="text-sm">Use the "Create Slots" tab to add your availability.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {timeSlots.map((slot) => (
                    <div
                      key={slot.id}
                      className={`flex items-center justify-between p-4 rounded-lg border ${
                        slot.isAvailable ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                      }`}
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`w-3 h-3 rounded-full ${
                          slot.isAvailable ? 'bg-green-500' : 'bg-red-500'
                        }`} />
                        <div>
                          <p className="font-medium">
                            {new Date(slot.startTime).toLocaleDateString('en-US', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </p>
                          <p className="text-sm text-gray-600">
                            {new Date(slot.startTime).toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true
                            })} - {new Date(slot.endTime).toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true
                            })}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          slot.isAvailable 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {slot.isAvailable ? 'Available' : 'Booked'}
                        </span>
                        
                        {slot.isAvailable && (
                          <button
                            onClick={() => deleteTimeSlot(slot.id)}
                            className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1-1H9a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}