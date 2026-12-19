import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSlotDocId,
  computeAvailableSlots,
  filterMenuItems,
  formatINR,
  formatTimeSlot12h,
  generateConfirmationCode,
  isMondayClosed,
  validateContactForm,
  validateReservationForm,
} from './restaurantLogic';
import { SEED_MENU_ITEMS } from '../data/restaurantData';

test('seed menu contains exactly 30 realistic items across all 5 categories', () => {
  assert.equal(SEED_MENU_ITEMS.length, 30);
  const categories = new Set(SEED_MENU_ITEMS.map((i) => i.category));
  assert.deepEqual([...categories].sort(), ['breads', 'desserts', 'drinks', 'mains', 'starters']);
  assert.equal(SEED_MENU_ITEMS.filter((i) => i.isSignature).length, 3);
});

test('filterMenuItems filters by category, veg-only, and global search query', () => {
  const breads = filterMenuItems(SEED_MENU_ITEMS, {
    category: 'breads',
    searchQuery: '',
    vegOnly: false,
  });
  assert.ok(breads.length >= 5);
  assert.ok(breads.every((i) => i.category === 'breads'));

  const vegBreads = filterMenuItems(SEED_MENU_ITEMS, {
    category: 'breads',
    searchQuery: '',
    vegOnly: true,
  });
  assert.ok(vegBreads.length < breads.length);
  assert.ok(vegBreads.every((i) => i.isVeg));

  const naanSearch = filterMenuItems(SEED_MENU_ITEMS, {
    category: 'desserts',
    searchQuery: 'naan',
    vegOnly: false,
  });
  assert.ok(naanSearch.length >= 2);
  assert.ok(naanSearch.every((i) => i.name.toLowerCase().includes('naan') || i.description.toLowerCase().includes('naan')));
});

test('computeAvailableSlots enforces Monday closure and remaining seat capacity', () => {
  // 2026-12-21 is a Monday
  assert.equal(isMondayClosed('2026-12-21'), true);
  const mondaySlots = computeAvailableSlots('2026-12-21', 2, []);
  assert.ok(mondaySlots.every((s) => !s.isAvailable));

  // 2026-12-22 is a Tuesday
  assert.equal(isMondayClosed('2026-12-22'), false);
  const tuesdaySlots = computeAvailableSlots('2026-12-22', 6, [
    { date: '2026-12-22', timeSlot: '19:45', bookedGuests: 20 },
    { date: '2026-12-22', timeSlot: '20:30', bookedGuests: 10 },
  ]);
  const slot1945 = tuesdaySlots.find((s) => s.timeSlot === '19:45');
  const slot2030 = tuesdaySlots.find((s) => s.timeSlot === '20:30');
  assert.equal(slot1945?.remainingSeats, 4);
  assert.equal(slot1945?.isAvailable, false);
  assert.equal(slot2030?.remainingSeats, 14);
  assert.equal(slot2030?.isAvailable, true);
});

test('buildSlotDocId and confirmation code follow strict Firestore blueprint patterns', () => {
  const slotDocId = buildSlotDocId('2026-12-22', '19:45');
  assert.equal(slotDocId, '2026-12-22_1945');
  assert.match(slotDocId, /^\d{4}-\d{2}-\d{2}_\d{4}$/);

  const code = generateConfirmationCode(() => 0.25);
  assert.match(code, /^SP-[A-Z0-9]{6}$/);
  assert.equal(formatTimeSlot12h('19:45'), '7:45 PM');
  assert.equal(formatINR(1850), '₹1,850');
});

test('validateReservationForm rejects invalid guests, Monday, phone, and accepts valid bookings', () => {
  assert.ok(
    validateReservationForm({
      date: '2026-12-21',
      timeSlot: '19:45',
      guests: 4,
      name: 'Priya Shah',
      phone: '+91 98200 12345',
      specialRequests: '',
    }),
  );
  assert.ok(
    validateReservationForm({
      date: '2026-12-22',
      timeSlot: '19:45',
      guests: 13,
      name: 'Priya Shah',
      phone: '+91 98200 12345',
      specialRequests: '',
    }),
  );
  assert.equal(
    validateReservationForm({
      date: '2026-12-22',
      timeSlot: '19:45',
      guests: 4,
      name: 'Priya Shah',
      phone: '+91 98200 12345',
      specialRequests: 'Window table please',
    }),
    null,
  );
});

test('validateContactForm enforces non-empty Name and Email with clear alert copy', () => {
  assert.equal(
    validateContactForm({ name: '', email: '', message: 'Hello' }),
    'Name and Email must be filled out!',
  );
  assert.equal(
    validateContactForm({ name: 'Aarav', email: '', message: 'Hello' }),
    'Name and Email must be filled out!',
  );
  assert.ok(validateContactForm({ name: 'Aarav', email: 'not-an-email', message: 'Hi' }));
  assert.equal(
    validateContactForm({ name: 'Aarav Patel', email: 'aarav@mumbai.in', message: 'Private dining inquiry' }),
    null,
  );
});
