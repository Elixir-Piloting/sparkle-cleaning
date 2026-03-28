"use client";

import { cn } from "@/lib/utils";

const TIME_SLOTS = [
  "8:00 AM",
  "10:00 AM",
  "12:00 PM",
  "2:00 PM",
  "4:00 PM",
] as const;

interface TimeSlotPickerProps {
  selected: string;
  onSelect: (slot: string) => void;
}

export function TimeSlotPicker({ selected, onSelect }: TimeSlotPickerProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {TIME_SLOTS.map((slot) => (
        <button
          key={slot}
          type="button"
          onClick={() => onSelect(slot)}
          className={cn(
            "px-4 py-2 rounded-lg border text-sm font-medium transition-colors",
            selected === slot
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border hover:border-primary/50 hover:bg-muted"
          )}
        >
          {slot}
        </button>
      ))}
    </div>
  );
}
