import { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Users } from 'lucide-react';
import { ReservationRecord, SlotAvailability } from '../types';
import { RESTAURANT_INFO } from '../data/restaurantData';
import {
  computeAvailableSlots,
  formatTimeSlot12h,
  getTodayISO,
  isMondayClosed,
  validateReservationForm,
} from '../utils/restaurantLogic';
import {
  createReservationWithSlotLock,
  fetchSlotAvailabilityForDate,
} from '../services/firestoreService';

function getInitialOpenDate(): string {
  const today = getTodayISO();
  if (!isMondayClosed(today)) return today;
  const d = new Date(`${today}T12:00:00`);
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

export function ReservationsPage() {
  const [date, setDate] = useState<string>(getInitialOpenDate);
  const [guests, setGuests] = useState<number>(2);
  const [timeSlot, setTimeSlot] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [specialRequests, setSpecialRequests] = useState<string>('');

  const [availability, setAvailability] = useState<SlotAvailability[]>([]);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<ReservationRecord | null>(null);

  useEffect(() => {
    let active = true;
    const loadSlots = async () => {
      if (!date || isMondayClosed(date)) {
        setAvailability([]);
        return;
      }
      setLoadingSlots(true);
      try {
        const rows = await fetchSlotAvailabilityForDate(date);
        if (active) setAvailability(rows);
      } catch (err) {
        console.warn('Unable to load live slot counts:', err);
        if (active) setAvailability([]);
      } finally {
        if (active) setLoadingSlots(false);
      }
    };
    loadSlots();
    return () => {
      active = false;
    };
  }, [date]);

  const computedSlots = useMemo(
    () => computeAvailableSlots(date, guests, availability),
    [date, guests, availability],
  );

  const availableSlots = useMemo(
    () => computedSlots.filter((s) => s.isAvailable),
    [computedSlots],
  );

  useEffect(() => {
    if (timeSlot && !availableSlots.some((s) => s.timeSlot === timeSlot)) {
      setTimeSlot('');
    }
  }, [availableSlots, timeSlot]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const validationError = validateReservationForm({
      date,
      timeSlot,
      guests,
      name,
      phone,
      specialRequests,
    });
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const record = await createReservationWithSlotLock({
        date,
        timeSlot,
        guests,
        name,
        phone,
        specialRequests,
      });
      setConfirmation(record);
      const refreshed = await fetchSlotAvailabilityForDate(date);
      setAvailability(refreshed);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'We could not confirm your table right now. Please call us directly.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setConfirmation(null);
    setTimeSlot('');
    setName('');
    setPhone('');
    setSpecialRequests('');
    setErrorMsg(null);
  };

  return (
    <section className="max-w-5xl mx-auto px-5 md:px-8 py-14 md:py-20">
      <div className="max-w-2xl mb-12">
        <p className="text-xs font-medium tracking-wider text-[#9A5A12] mb-2">Table Bookings</p>
        <h1 className="font-serif text-4xl md:text-6xl font-semibold text-[#1C1410] mb-4">
          Reserve a Table
        </h1>
        <p className="text-sm md:text-base text-[#615246] leading-relaxed">
          Book tables for 1 to 12 guests directly with our dining room. For larger private gatherings, call us on {RESTAURANT_INFO.phone}.
        </p>
      </div>

      {confirmation ? (
        <div
          data-testid="reservation-confirmation"
          className="border border-[#E5DBCB] bg-white p-8 md:p-12 max-w-2xl"
        >
          <div className="inline-flex items-center gap-2 text-[#1E6B3A] text-sm font-medium mb-4">
            <CheckCircle2 className="w-5 h-5" />
            <span>Reservation confirmed</span>
          </div>
          <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#1C1410] mb-2">
            We look forward to hosting you, {confirmation.name}.
          </h2>
          <p className="text-sm text-[#615246] mb-8">
            Keep this confirmation code handy when arriving at {RESTAURANT_INFO.name}.
          </p>

          <div className="bg-[#FAF7F2] border border-[#E5DBCB] p-6 mb-8">
            <p className="text-xs text-[#615246] mb-1">Confirmation code</p>
            <p className="font-mono text-2xl md:text-3xl font-medium tracking-wider text-[#1C1410]">
              {confirmation.confirmationCode}
            </p>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-y border-[#E5DBCB] mb-8 text-sm">
            <div>
              <dt className="text-xs text-[#615246] mb-1">Date</dt>
              <dd className="font-medium text-[#1C1410] tabular-nums">{confirmation.date}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#615246] mb-1">Time</dt>
              <dd className="font-medium text-[#1C1410] tabular-nums">
                {formatTimeSlot12h(confirmation.timeSlot)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#615246] mb-1">Guests</dt>
              <dd className="font-medium text-[#1C1410] tabular-nums">
                {confirmation.guests} {confirmation.guests === 1 ? 'guest' : 'guests'}
              </dd>
            </div>
          </dl>

          {confirmation.specialRequests && (
            <p className="text-sm text-[#615246] mb-8">
              <strong className="text-[#1C1410]">Special request:</strong>{' '}
              {confirmation.specialRequests}
            </p>
          )}

          <button
            type="button"
            onClick={resetForm}
            className="px-6 py-3 bg-[#1C1410] text-[#FAF7F2] text-sm font-medium hover:bg-[#9A5A12] transition-colors cursor-pointer"
          >
            Book another table
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <form onSubmit={handleSubmit} noValidate className="lg:col-span-8 space-y-8">
            {errorMsg && (
              <div
                role="alert"
                className="border border-[#9B2226]/35 bg-[#9B2226]/5 text-[#7A1B1E] px-4 py-3 text-sm"
              >
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="res-date"
                  className="flex items-center gap-2 text-xs font-medium text-[#1C1410] mb-2"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#9A5A12]" />
                  Date
                </label>
                <input
                  id="res-date"
                  type="date"
                  min={getTodayISO()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E5DBCB] text-sm text-[#1C1410] tabular-nums focus:border-[#9A5A12]"
                />
              </div>

              <div>
                <label
                  htmlFor="res-guests"
                  className="flex items-center gap-2 text-xs font-medium text-[#1C1410] mb-2"
                >
                  <Users className="w-3.5 h-3.5 text-[#9A5A12]" />
                  Number of guests
                </label>
                <select
                  id="res-guests"
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E5DBCB] text-sm text-[#1C1410] focus:border-[#9A5A12]"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Guest' : 'Guests'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="flex items-center gap-2 text-xs font-medium text-[#1C1410]">
                  <Clock className="w-3.5 h-3.5 text-[#9A5A12]" />
                  Available time slots
                </span>
                {loadingSlots && <span className="text-xs text-[#615246]">Checking tables...</span>}
              </div>

              {isMondayClosed(date) ? (
                <p className="text-sm text-[#615246] py-4 px-4 bg-[#F2ECE1] border border-[#E5DBCB]">
                  We are closed on Mondays for tandoor maintenance. Please select Tuesday through Sunday.
                </p>
              ) : availableSlots.length === 0 ? (
                <p className="text-sm text-[#615246] py-4 px-4 bg-[#F2ECE1] border border-[#E5DBCB]">
                  No slots can accommodate {guests} guests on this date. Please choose another date or smaller party size.
                </p>
              ) : (
                <div
                  role="group"
                  aria-label="Available reservation time slots"
                  className="grid grid-cols-2 sm:grid-cols-4 gap-3"
                >
                  {availableSlots.map((slot) => {
                    const selected = timeSlot === slot.timeSlot;
                    return (
                      <button
                        key={slot.timeSlot}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setTimeSlot(slot.timeSlot)}
                        className={`py-3 px-2 border text-center transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#1C1410] border-[#1C1410] text-[#FAF7F2]'
                            : 'bg-white border-[#E5DBCB] text-[#1C1410] hover:border-[#9A5A12]'
                        }`}
                      >
                        <span className="block font-mono text-sm font-medium tabular-nums">
                          {slot.label}
                        </span>
                        <span
                          className={`block text-[11px] mt-0.5 tabular-nums ${
                            selected ? 'text-[#E5B86E]' : 'text-[#615246]'
                          }`}
                        >
                          {slot.remainingSeats} left
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label htmlFor="res-name" className="block text-xs font-medium text-[#1C1410] mb-2">
                  Full name
                </label>
                <input
                  id="res-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E5DBCB] text-sm text-[#1C1410] focus:border-[#9A5A12]"
                />
              </div>

              <div>
                <label htmlFor="res-phone" className="block text-xs font-medium text-[#1C1410] mb-2">
                  Phone number
                </label>
                <input
                  id="res-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98200 12345"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E5DBCB] text-sm text-[#1C1410] tabular-nums focus:border-[#9A5A12]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="res-requests"
                className="block text-xs font-medium text-[#1C1410] mb-2"
              >
                Special requests (optional)
              </label>
              <textarea
                id="res-requests"
                rows={3}
                maxLength={300}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="High chair, anniversary table, Jain preparation, allergies..."
                className="w-full px-3.5 py-2.5 bg-white border border-[#E5DBCB] text-sm text-[#1C1410] focus:border-[#9A5A12]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || isMondayClosed(date) || availableSlots.length === 0}
              className="px-7 py-3.5 bg-[#9A5A12] text-white text-sm font-semibold hover:bg-[#7E480C] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {submitting ? 'Confirming table...' : 'Confirm reservation'}
            </button>
          </form>

          <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#E5DBCB] pt-8 lg:pt-0 lg:pl-10 space-y-6 text-sm text-[#615246]">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#1C1410] mb-2">
                Service Hours
              </h2>
              <div className="space-y-2.5">
                {RESTAURANT_INFO.hoursDetail.map((row) => (
                  <div key={row.days}>
                    <p className="font-medium text-[#1C1410]">{row.days}</p>
                    <p className="text-xs mt-0.5">
                      {row.lunch}
                      {row.dinner ? ` · ${row.dinner}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-[#E5DBCB]">
              <h2 className="font-serif text-2xl font-semibold text-[#1C1410] mb-2">
                Booking Notes
              </h2>
              <p className="leading-relaxed">
                Tables are held for 15 minutes past reservation time. Seating capacity adjusts live as bookings are confirmed.
              </p>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
