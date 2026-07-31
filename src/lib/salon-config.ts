/**
 * ============================================================================
 *  SALON CONFIG — PLACEHOLDERS
 *  Replace every value in this file with the client's real details before launch.
 *  Everything customer-facing about the business lives here so it is easy to swap.
 * ============================================================================
 */
export const SALON = {
  // TODO(client): real business name
  name: "ARB Pet Grooming",
  tagline: "Gentle, loving grooming for the pets you adore.",
  // TODO(client): real contact details
  phone: "+91 90000 00000",
  email: "hello@arbgrooming.example",
  // TODO(client): real address (shown to customers + used in booking context)
  address: "123 Placeholder Street, Your City",
  // TODO(client): real opening hours copy for the landing page
  hoursLabel: "Mon–Sat, 9:00 AM – 6:00 PM",
};

/**
 * Booking availability config. The calendar generates slots from these values,
 * then greys out slots that are already booked (one booking per slot).
 */
export const BOOKING = {
  // Days the salon is open. 0 = Sunday ... 6 = Saturday.
  openDays: [1, 2, 3, 4, 5, 6],
  // TODO(client): real opening/closing time (24h) and slot length.
  openHour: 9, // 9:00 AM
  closeHour: 18, // 6:00 PM (last slot starts before this)
  slotMinutes: 60,
  // How far ahead customers may book.
  maxDaysAhead: 45,
};

export type Slot = {
  /** "HH:MM" 24h, matches Postgres `time` values. */
  value: string;
  /** Friendly label, e.g. "10:00 AM". */
  label: string;
};

/** Generate the candidate slots for a day from BOOKING config. */
export function generateSlots(): Slot[] {
  const slots: Slot[] = [];
  const totalMinutesStart = BOOKING.openHour * 60;
  const totalMinutesEnd = BOOKING.closeHour * 60;
  for (
    let m = totalMinutesStart;
    m + BOOKING.slotMinutes <= totalMinutesEnd;
    m += BOOKING.slotMinutes
  ) {
    const h = Math.floor(m / 60);
    const min = m % 60;
    const value = `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
    slots.push({ value, label: formatTimeLabel(h, min) });
  }
  return slots;
}

/** "HH:MM[:SS]" (Postgres time) -> "10:00 AM". */
export function formatTimeLabel(hour: number, minute: number): string {
  const period = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${String(minute).padStart(2, "0")} ${period}`;
}

/** Format a stored "HH:MM:SS" or "HH:MM" time string for display. */
export function formatStoredTime(time: string): string {
  const [h, m] = time.split(":");
  return formatTimeLabel(Number(h), Number(m ?? 0));
}

export function isOpenOn(date: Date): boolean {
  return BOOKING.openDays.includes(date.getDay());
}
