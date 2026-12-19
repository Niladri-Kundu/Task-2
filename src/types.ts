export type MenuCategory = 'starters' | 'mains' | 'breads' | 'desserts' | 'drinks';

export type SpiceLevel = 0 | 1 | 2 | 3;

export type ReservationStatus = 'confirmed' | 'seated' | 'no-show';

export type PageRoute = 'home' | 'menu' | 'reservations' | 'about' | 'contact' | 'admin';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: MenuCategory;
  price: number;
  isVeg: boolean;
  spiceLevel: SpiceLevel;
  isSignature: boolean;
  available: boolean;
  sortOrder: number;
  image?: string;
}

export interface SlotAvailability {
  date: string;
  timeSlot: string;
  bookedGuests: number;
}

export interface ReservationRecord {
  id: string;
  confirmationCode: string;
  date: string;
  timeSlot: string;
  slotDocId: string;
  guests: number;
  name: string;
  phone: string;
  specialRequests: string;
  status: ReservationStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactInquiryInput {
  name: string;
  email: string;
  message: string;
}
