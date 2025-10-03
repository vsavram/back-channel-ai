import { cn } from "@/lib/utils";

interface TimeSlotPickerProps {
  selectedTime: string | null;
  onTimeSelect: (time: string) => void;
  availableSlots: string[];
}

export function TimeSlotPicker({ selectedTime, onTimeSelect, availableSlots }: TimeSlotPickerProps) {
  const morningSlots = availableSlots.filter((slot) => {
    const hour = parseInt(slot.split(":")[0]);
    const isPM = slot.includes("PM");
    return !isPM || (isPM && hour === 12);
  });

  const afternoonSlots = availableSlots.filter((slot) => {
    const hour = parseInt(slot.split(":")[0]);
    const isPM = slot.includes("PM");
    return isPM && hour !== 12;
  });

  const renderTimeSlots = (slots: string[], label: string) => (
    <div className="mb-6">
      <h4 className="text-sm font-medium text-gray-700 mb-3">{label}</h4>
      <div className="grid grid-cols-3 gap-2">
        {slots.map((slot) => (
          <button
            key={slot}
            onClick={() => onTimeSelect(slot)}
            className={cn(
              "px-3 py-2 text-sm rounded-md border transition-colors",
              selectedTime === slot
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-700 border-gray-300 hover:border-blue-400"
            )}
          >
            {slot}
          </button>
        ))}
      </div>
    </div>
  );

  if (availableSlots.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No time slots available for this date.</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Select a time</h3>
      {morningSlots.length > 0 && renderTimeSlots(morningSlots, "Morning")}
      {afternoonSlots.length > 0 && renderTimeSlots(afternoonSlots, "Afternoon & Evening")}
    </div>
  );
}