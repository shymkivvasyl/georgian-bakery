// Bakery rules for pickup time (same as on the frontend)
const OPEN_HOUR = 7;
const CLOSE_HOUR = 21;
const SLOT_MINUTES = 15;

// Date → Kyiv day, month, year, hour, minute (server works in UTC)
function getKyivTime(date) {
  // Show the date as Kyiv time, as parts
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Kyiv',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const kyivTime = {
    day: Number(parts.find((p) => p.type === 'day')?.value),
    month: Number(parts.find((p) => p.type === 'month')?.value),
    year: Number(parts.find((p) => p.type === 'year')?.value),
    hour: Number(parts.find((p) => p.type === 'hour')?.value),
    minute: Number(parts.find((p) => p.type === 'minute')?.value),
  };

  return kyivTime;
}

// true = the order can be picked up at this time
export function isPickupTimeValid(pickupTime) {
  // 0. Not a real date (e.g. "abc") → not valid
  if (!(pickupTime instanceof Date) || Number.isNaN(pickupTime.getTime())) return false;

  const now = new Date();
  const pickup = getKyivTime(pickupTime);
  const today = getKyivTime(now);

  // 1. Not in the past
  if (pickupTime.getTime() <= now.getTime()) return false;

  // 2. Only today (same day, month and year in Kyiv)
  const isToday =
    pickup.day === today.day && pickup.month === today.month && pickup.year === today.year;
  if (!isToday) return false;

  // 3. Only :00, :15, :30, :45
  if (pickup.minute % SLOT_MINUTES !== 0) return false;

  // 4. From 7:00 to 21:00 (in minutes from midnight: 420 ... 1260)
  const minutes = pickup.hour * 60 + pickup.minute;
  return minutes >= OPEN_HOUR * 60 && minutes <= CLOSE_HOUR * 60;
}
