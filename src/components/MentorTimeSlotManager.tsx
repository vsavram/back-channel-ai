'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface TimeSlot {
  id?: string;
  startTime: string;
  endTime: string;
  timezone: string;
  isAvailable?: boolean;
}

export default function MentorTimeSlotManager() {
  const { data: session } = useSession();
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [newSlot, setNewSlot] = useState<TimeSlot>({
    startTime: '',
    endTime: '',
    timezone: 'America/New_York',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session?.user?.role === 'MENTOR') {
      fetchTimeSlots();
    }
  }, [session]);

  const fetchTimeSlots = async () => {
    try {
      const response = await fetch('/api/mentors/time-slots?includeBooked=true');
      if (response.ok) {
        const data = await response.json();
        setTimeSlots(data);
      }
    } catch (error) {
      console.error('Failed to fetch time slots:', error);
    }
  };

  const addTimeSlot = async () => {
    if (!newSlot.startTime || !newSlot.endTime) return;

    setLoading(true);
    try {
      const response = await fetch('/api/mentors/time-slots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timeSlots: [newSlot] }),
      });

      if (response.ok) {
        await fetchTimeSlots();
        setNewSlot({
          startTime: '',
          endTime: '',
          timezone: 'America/New_York',
        });
      }
    } catch (error) {
      console.error('Failed to add time slot:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateWeeklySlots = () => {
    if (!newSlot.startTime || !newSlot.endTime) return;

    const slots: TimeSlot[] = [];
    const startDate = new Date(newSlot.startTime);
    const endDate = new Date(newSlot.endTime);
    const duration = endDate.getTime() - startDate.getTime();

    // Generate next 4 weeks of the same time slot
    for (let week = 0; week < 4; week++) {
      const weekStart = new Date(startDate);
      weekStart.setDate(weekStart.getDate() + (week * 7));
      
      const weekEnd = new Date(weekStart.getTime() + duration);
      
      slots.push({
        startTime: weekStart.toISOString().slice(0, 16),
        endTime: weekEnd.toISOString().slice(0, 16),
        timezone: newSlot.timezone,
      });
    }

    return slots;
  };

  const addWeeklySlots = async () => {
    const slots = generateWeeklySlots();
    if (!slots) return;

    setLoading(true);
    try {
      const response = await fetch('/api/mentors/time-slots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timeSlots: slots }),
      });

      if (response.ok) {
        await fetchTimeSlots();
        setNewSlot({
          startTime: '',
          endTime: '',
          timezone: 'America/New_York',
        });
      }
    } catch (error) {
      console.error('Failed to add weekly slots:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteTimeSlot = async (timeSlotId: string) => {
    try {
      const response = await fetch('/api/mentors/time-slots', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timeSlotId }),
      });

      if (response.ok) {
        await fetchTimeSlots();
      }
    } catch (error) {
      console.error('Failed to delete time slot:', error);
    }
  };

  if (session?.user?.role !== 'MENTOR') {
    return <div className="text-center py-8 text-gray-500">Access denied. Mentors only.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Manage Available Time Slots</h2>
        <p className="text-gray-600 mb-6">Add time slots when you're available for mentorship sessions. Mentees can book these specific slots.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Time
            </label>
            <input
              type="datetime-local"
              value={newSlot.startTime}
              onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Time
            </label>
            <input
              type="datetime-local"
              value={newSlot.endTime}
              onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Timezone
            </label>
            <select
              value={newSlot.timezone}
              onChange={(e) => setNewSlot({ ...newSlot, timezone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="America/New_York">Eastern Time</option>
              <option value="America/Chicago">Central Time</option>
              <option value="America/Denver">Mountain Time</option>
              <option value="America/Los_Angeles">Pacific Time</option>
            </select>
          </div>
          
          <div className="flex items-end space-x-2">
            <button
              onClick={addTimeSlot}
              disabled={loading || !newSlot.startTime || !newSlot.endTime}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 text-sm"
            >
              Add Slot
            </button>
            <button
              onClick={addWeeklySlots}
              disabled={loading || !newSlot.startTime || !newSlot.endTime}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 text-sm"
            >
              Add 4 Weeks
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Your Time Slots ({timeSlots.length})</h3>
        {timeSlots.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No time slots created yet. Add your first slot above!</p>
        ) : (
          <div className="grid gap-4">
            {timeSlots.map((slot, index) => (
              <div key={slot.id || index} className={`flex items-center justify-between p-4 border rounded-lg ${
                slot.isAvailable ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'
              }`}>
                <div>
                  <div className="font-medium">
                    {new Date(slot.startTime).toLocaleDateString()} at{' '}
                    {new Date(slot.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                    {new Date(slot.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div className="text-sm text-gray-500">
                    {slot.timezone} • {slot.isAvailable ? (
                      <span className="text-green-600">Available</span>
                    ) : (
                      <span className="text-gray-600">Booked/Unavailable</span>
                    )}
                  </div>
                </div>
                {slot.isAvailable && (
                  <button
                    onClick={() => deleteTimeSlot(slot.id!)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}