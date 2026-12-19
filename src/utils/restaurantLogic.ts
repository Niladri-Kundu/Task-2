import { MenuCategory, MenuItem, SlotAvailability } from '../types';
import { RESTAURANT_INFO, TIME_SLOTS } from '../data/restaurantData';

export interface MenuFilterState {
  category: MenuCategory;
  searchQuery: string;
  vegOnly: boolean;
}

export function filterMenuItems(items: MenuItem[], filter: MenuFilterState): MenuItem[] {
  const q = filter.searchQuery.trim().toLowerCase();
  return items
    .filter((item) => {
      if (!q && item.category !== filter.category) {
        return false;
      }
      if (filter.vegOnly && !item.isVeg) {
        return false;
      }
      if (q) {
        const matchesText =
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q);
        return matchesText;
      }
      return true;
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function spiceLabel(level: number): string {
  if (level <= 0) return 'No Spice';
  if (level === 1) return 'Mild';
  if (level === 2) return 'Medium';
  return 'Fiery';
}

export function buildSlotDocId(date: string, timeSlot: string): string {
  return `${date}_${timeSlot.replace(':', '')}`;
}

export function formatTimeSlot12h(timeSlot: string): string {
  const [hStr, mStr] = timeSlot.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr} ${suffix}`;
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isValidReservationDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T12:00:00`);
  return !Number.isNaN(parsed.getTime());
}

export function isMondayClosed(dateStr: string): boolean {
  if (!isValidReservationDate(dateStr)) return false;
  return new Date(`${dateStr}T12:00:00`).getDay() === 1;
}

export interface ComputedSlotStatus {
  timeSlot: string;
  label: string;
  bookedGuests: number;
  remainingSeats: number;
  isAvailable: boolean;
}

export function computeAvailableSlots(
  date: string,
  guests: number,
  availabilityRows: SlotAvailability[],
  maxCapacity: number = RESTAURANT_INFO.maxGuestsPerSlot,
): ComputedSlotStatus[] {
  const closed = isMondayClosed(date);
  const map = new Map<string, number>();
  for (const row of availabilityRows) {
    if (row.date === date) {
      map.set(row.timeSlot, row.bookedGuests);
    }
  }

  return TIME_SLOTS.map((timeSlot) => {
    const bookedGuests = map.get(timeSlot) ?? 0;
    const remainingSeats = Math.max(0, maxCapacity - bookedGuests);
    const isAvailable = !closed && remainingSeats >= guests;
    return {
      timeSlot,
      label: formatTimeSlot12h(timeSlot),
      bookedGuests,
      remainingSeats,
      isAvailable,
    };
  });
}

export function generateConfirmationCode(randomFn: () => number = Math.random): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(randomFn() * chars.length)];
  }
  return `SP-${code}`;
}

export function validateReservationForm(input: {
  date: string;
  timeSlot: string;
  guests: number;
  name: string;
  phone: string;
  specialRequests: string;
}): string | null {
  if (!isValidReservationDate(input.date)) {
    return 'Please select a valid reservation date.';
  }
  if (isMondayClosed(input.date)) {
    return 'Shahi Pakwaan is closed on Mondays for tandoor maintenance. Please choose Tuesday through Sunday.';
  }
  if (!input.timeSlot || !/^\d{2}:\d{2}$/.test(input.timeSlot)) {
    return 'Please choose an available time slot.';
  }
  if (!Number.isInteger(input.guests) || input.guests < 1 || input.guests > 12) {
    return 'Party size must be between 1 and 12 guests.';
  }
  const trimmedName = input.name.trim();
  if (trimmedName.length < 2 || trimmedName.length > 80) {
    return 'Please enter your full name (2–80 characters).';
  }
  const trimmedPhone = input.phone.trim();
  if (!/^[0-9+\-\s()]{8,20}$/.test(trimmedPhone)) {
    return 'Please enter a valid contact phone number (8–20 characters).';
  }
  if (input.specialRequests.trim().length > 300) {
    return 'Special requests must be under 300 characters.';
  }
  return null;
}

export function validateContactForm(input: {
  name: string;
  email: string;
  message: string;
}): string | null {
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  if (name === '' || email === '') {
    return 'Name and Email must be filled out!';
  }
  if (name.length < 2 || name.length > 80) {
    return 'Please enter a valid name (2–80 characters).';
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 120) {
    return 'Please enter a valid email address.';
  }
  if (message.length > 1000) {
    return 'Message must be under 1,000 characters.';
  }
  return null;
}

export function buildWhatsAppOrderUrl(customText?: string): string {
  const msg = encodeURIComponent(customText || RESTAURANT_INFO.whatsappMessage);
  return `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${msg}`;
}
