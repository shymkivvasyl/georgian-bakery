import { OPEN_HOUR, CLOSE_HOUR, SLOT_MINUTES, MIN_LEAD_MINUTES } from './constants';

// Pickup times for today that the bakery can still make: ['15:30', '15:45', ..., '21:00']
export const getPickupSlots = (now: Date): string[] => {
  const slotsCount = ((CLOSE_HOUR - OPEN_HOUR) * 60) / SLOT_MINUTES + 1;
  const earliest = now.getTime() + MIN_LEAD_MINUTES * 60 * 1000;

  const slots = Array.from({ length: slotsCount }, (_, i) => {
    const totalMinutes = OPEN_HOUR * 60 + i * SLOT_MINUTES;

    const slot = new Date(now);

    slot.setHours(Math.floor(totalMinutes / 60), totalMinutes % 60, 0, 0);

    return slot;
  });

  return slots
    .filter((slot) => slot.getTime() >= earliest)
    .map((slot) => `${slot.getHours()}:${String(slot.getMinutes()).padStart(2, '0')}`);
};
