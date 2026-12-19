import { useEffect, useState } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import { Check, Database, Edit3, LogOut, ShieldCheck, X } from 'lucide-react';
import { ADMIN_EMAIL, auth, googleProvider } from '../firebase';
import { MenuCategory, MenuItem, ReservationRecord, ReservationStatus, SpiceLevel } from '../types';
import { CATEGORY_LABELS } from '../data/restaurantData';
import {
  fetchReservationsForDate,
  seedMenuItemsToDatabase,
  updateMenuItemRecord,
  updateReservationStatus,
} from '../services/firestoreService';
import { formatINR, formatTimeSlot12h, getTodayISO } from '../utils/restaurantLogic';

interface AdminPageProps {
  user: User | null;
  authReady: boolean;
  menuItems: MenuItem[];
  menuFromDatabase: boolean;
  onRefreshMenu: () => Promise<void>;
}

type AdminTab = 'reservations' | 'menu';

export function AdminPage({
  user,
  authReady,
  menuItems,
  menuFromDatabase,
  onRefreshMenu,
}: AdminPageProps) {
  const [tab, setTab] = useState<AdminTab>('reservations');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayISO);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [loadingRes, setLoadingRes] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [savingItem, setSavingItem] = useState(false);

  const isAuthorizedAdmin =
    Boolean(user) &&
    user?.emailVerified === true &&
    user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  useEffect(() => {
    if (!authReady || !isAuthorizedAdmin) return;
    let active = true;
    const load = async () => {
      setLoadingRes(true);
      setErrorMsg(null);
      try {
        const list = await fetchReservationsForDate(selectedDate);
        if (active) setReservations(list);
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Unable to load reservations for this day.',
          );
        }
      } finally {
        if (active) setLoadingRes(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [authReady, isAuthorizedAdmin, selectedDate]);

  const handleSignIn = async () => {
    setErrorMsg(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign-in cancelled or failed.');
    }
  };

  const handleStatusChange = async (res: ReservationRecord, nextStatus: ReservationStatus) => {
    setErrorMsg(null);
    setNotice(null);
    try {
      await updateReservationStatus(res.id, nextStatus);
      setReservations((prev) =>
        prev.map((row) => (row.id === res.id ? { ...row, status: nextStatus } : row)),
      );
      setNotice(`Marked ${res.name} (${res.confirmationCode}) as ${nextStatus}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleSeedDatabase = async () => {
    setErrorMsg(null);
    setNotice(null);
    setSeeding(true);
    try {
      const count = await seedMenuItemsToDatabase();
      await onRefreshMenu();
      setNotice(`Database synced — ${count} menu items ready.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to seed menu items.');
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setErrorMsg(null);
    setNotice(null);
    setSavingItem(true);
    try {
      if (!menuFromDatabase) {
        await seedMenuItemsToDatabase();
      }
      await updateMenuItemRecord(editingItem);
      await onRefreshMenu();
      setNotice(`Updated “${editingItem.name}” (${formatINR(editingItem.price)}).`);
      setEditingItem(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save menu item.');
    } finally {
      setSavingItem(false);
    }
  };

  if (!authReady) {
    return (
      <section className="max-w-5xl mx-auto px-5 md:px-8 py-20 text-sm text-[#615246]">
        Checking staff session...
      </section>
    );
  }

  if (!user) {
    return (
      <section className="max-w-xl mx-auto px-5 md:px-8 py-20">
        <div className="border border-[#E5DBCB] bg-white p-8 md:p-10">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#9A5A12] mb-3">
            <ShieldCheck className="w-4 h-4" />
            <span>Staff Console</span>
          </div>
          <h1 className="font-serif text-4xl font-semibold text-[#1C1410] mb-3">
            Admin Sign In
          </h1>
          <p className="text-sm text-[#615246] leading-relaxed mb-8">
            Sign in with the authorized Google account to manage daily reservations, mark guests seated or no-show, and edit menu prices.
          </p>
          {errorMsg && (
            <p role="alert" className="mb-4 text-sm text-[#9B2226]">
              {errorMsg}
            </p>
          )}
          <button
            type="button"
            onClick={handleSignIn}
            className="w-full py-3 bg-[#1C1410] text-[#FAF7F2] text-sm font-medium hover:bg-[#9A5A12] transition-colors cursor-pointer"
          >
            Sign in with Google
          </button>
        </div>
      </section>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <section className="max-w-xl mx-auto px-5 md:px-8 py-20">
        <div className="border border-[#E5DBCB] bg-white p-8 md:p-10">
          <h1 className="font-serif text-3xl font-semibold text-[#1C1410] mb-3">
            Access Restricted
          </h1>
          <p className="text-sm text-[#615246] leading-relaxed mb-6">
            Signed in as <strong className="text-[#1C1410]">{user.email}</strong>. Only authorized restaurant managers can access guest reservations and menu editing.
          </p>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#E5DBCB] text-sm font-medium text-[#1C1410] hover:border-[#1C1410] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </section>
    );
  }

  const seatedCount = reservations.filter((r) => r.status === 'seated').length;
  const noShowCount = reservations.filter((r) => r.status === 'no-show').length;
  const totalGuests = reservations.reduce((acc, r) => acc + r.guests, 0);

  return (
    <section className="max-w-7xl mx-auto px-5 md:px-8 py-14 md:py-18">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E5DBCB] mb-8">
        <div>
          <p className="text-xs font-medium tracking-wider text-[#9A5A12] mb-2">Staff Console</p>
          <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#1C1410]">
            Service & Menu Manager
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!menuFromDatabase && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedDatabase}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#9A5A12] text-white text-xs font-medium hover:bg-[#7E480C] disabled:opacity-50 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              {seeding ? 'Seeding...' : 'Seed 30 Menu Items'}
            </button>
          )}
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#E5DBCB] text-xs font-medium text-[#1C1410] hover:border-[#1C1410] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="mb-6 border border-[#1E6B3A]/35 bg-[#1E6B3A]/5 text-[#17542D] px-4 py-3 text-sm flex items-center justify-between gap-4"
        >
          <span>{notice}</span>
          <button
            type="button"
            aria-label="Dismiss notice"
            onClick={() => setNotice(null)}
            className="cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mb-6 border border-[#9B2226]/35 bg-[#9B2226]/5 text-[#7A1B1E] px-4 py-3 text-sm"
        >
          {errorMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-8 border-b border-[#E5DBCB]">
        <button
          type="button"
          onClick={() => setTab('reservations')}
          className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
            tab === 'reservations'
              ? 'border-[#9A5A12] text-[#1C1410]'
              : 'border-transparent text-[#615246] hover:text-[#1C1410]'
          }`}
        >
          Reservations
        </button>
        <button
          type="button"
          onClick={() => setTab('menu')}
          className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
            tab === 'menu'
              ? 'border-[#9A5A12] text-[#1C1410]'
              : 'border-transparent text-[#615246] hover:text-[#1C1410]'
          }`}
        >
          Menu Items ({menuItems.length})
        </button>
      </div>

      {tab === 'reservations' ? (
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8">
            <div>
              <label
                htmlFor="admin-date"
                className="block text-xs font-medium text-[#615246] mb-1.5"
              >
                Viewing reservations for
              </label>
              <input
                id="admin-date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3.5 py-2 bg-white border border-[#E5DBCB] text-sm text-[#1C1410] tabular-nums"
              />
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-[#615246] tabular-nums">
              <span>
                <strong className="text-base font-semibold text-[#1C1410] mr-1">
                  {reservations.length}
                </strong>
                Bookings
              </span>
              <span>
                <strong className="text-base font-semibold text-[#1C1410] mr-1">
                  {totalGuests}
                </strong>
                Total covers
              </span>
              <span>
                <strong className="text-base font-semibold text-[#1E6B3A] mr-1">
                  {seatedCount}
                </strong>
                Seated
              </span>
              <span>
                <strong className="text-base font-semibold text-[#9B2226] mr-1">
                  {noShowCount}
                </strong>
                No-show
              </span>
            </div>
          </div>

          {loadingRes ? (
            <p className="py-12 text-sm text-[#615246]">Loading bookings for {selectedDate}...</p>
          ) : reservations.length === 0 ? (
            <div className="py-14 px-6 text-center border border-[#E5DBCB] bg-[#F2ECE1]/40 text-sm text-[#615246]">
              No reservations booked for {selectedDate}.
            </div>
          ) : (
            <div className="overflow-x-auto border border-[#E5DBCB] bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F2ECE1] border-b border-[#E5DBCB] text-xs font-medium text-[#615246]">
                  <tr>
                    <th className="py-3 px-4">Time</th>
                    <th className="py-3 px-4">Guest</th>
                    <th className="py-3 px-4">Party</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DBCB]">
                  {reservations.map((res) => (
                    <tr key={res.id}>
                      <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap">
                        {formatTimeSlot12h(res.timeSlot)}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-[#1C1410]">{res.name}</p>
                        {res.specialRequests && (
                          <p className="text-xs text-[#615246] mt-0.5 max-w-xs truncate">
                            {res.specialRequests}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums">{res.guests}</td>
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums whitespace-nowrap">
                        {res.phone}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums whitespace-nowrap">
                        {res.confirmationCode}
                      </td>
                      <td className="py-3.5 px-4 capitalize font-medium text-xs whitespace-nowrap">
                        <span
                          className={
                            res.status === 'seated'
                              ? 'text-[#1E6B3A]'
                              : res.status === 'no-show'
                              ? 'text-[#9B2226]'
                              : 'text-[#9A5A12]'
                          }
                        >
                          {res.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(res, 'seated')}
                          className="px-2.5 py-1 text-xs border border-[#1E6B3A] text-[#1E6B3A] hover:bg-[#1E6B3A] hover:text-white transition-colors cursor-pointer"
                        >
                          Seated
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(res, 'no-show')}
                          className="px-2.5 py-1 text-xs border border-[#9B2226] text-[#9B2226] hover:bg-[#9B2226] hover:text-white transition-colors cursor-pointer"
                        >
                          No-show
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {!menuFromDatabase && (
            <div className="border border-[#E5DBCB] bg-[#F2ECE1] px-4 py-3 text-sm text-[#231A14]">
              Menu is currently showing the built-in 30-item catalog. Click <strong>Seed 30 Menu Items</strong> above (or save an edit) to store all items in Firestore.
            </div>
          )}

          <div className="overflow-x-auto border border-[#E5DBCB] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F2ECE1] border-b border-[#E5DBCB] text-xs font-medium text-[#615246]">
                <tr>
                  <th className="py-3 px-4">Dish</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Dietary</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DBCB]">
                {menuItems.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-[#1C1410]">{item.name}</p>
                      <p className="text-xs text-[#615246] line-clamp-1 max-w-md">
                        {item.description}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 capitalize text-xs text-[#615246]">
                      {item.category}
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      {item.isVeg ? 'Veg' : 'Non-Veg'}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap">
                      {formatINR(item.price)}
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      {item.available ? 'Available' : 'Sold out'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        aria-label={`Edit ${item.name}`}
                        onClick={() => setEditingItem({ ...item })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-[#E5DBCB] text-[#1C1410] hover:border-[#9A5A12] cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Menu Item Dialog */}
      {editingItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Edit ${editingItem.name}`}
          className="fixed inset-0 z-50 bg-[#1C1410]/70 flex items-center justify-center p-4"
          onClick={() => setEditingItem(null)}
        >
          <form
            onSubmit={handleSaveMenuItem}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-[#E5DBCB] w-full max-w-lg p-6 md:p-8 space-y-5"
          >
            <div className="flex items-start justify-between">
              <h2 className="font-serif text-2xl font-semibold text-[#1C1410]">
                Edit Menu Item
              </h2>
              <button
                type="button"
                aria-label="Close editor"
                onClick={() => setEditingItem(null)}
                className="text-[#615246] hover:text-[#1C1410] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label htmlFor="edit-name" className="block text-xs font-medium text-[#1C1410] mb-1">
                Name
              </label>
              <input
                id="edit-name"
                type="text"
                required
                value={editingItem.name}
                onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5DBCB] text-sm"
              />
            </div>

            <div>
              <label htmlFor="edit-desc" className="block text-xs font-medium text-[#1C1410] mb-1">
                Description
              </label>
              <textarea
                id="edit-desc"
                rows={3}
                required
                value={editingItem.description}
                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5DBCB] text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="edit-price" className="block text-xs font-medium text-[#1C1410] mb-1">
                  Price (INR)
                </label>
                <input
                  id="edit-price"
                  type="number"
                  min={10}
                  max={15000}
                  required
                  value={editingItem.price}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, price: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-[#E5DBCB] text-sm font-mono tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="edit-cat" className="block text-xs font-medium text-[#1C1410] mb-1">
                  Category
                </label>
                <select
                  id="edit-cat"
                  value={editingItem.category}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, category: e.target.value as MenuCategory })
                  }
                  className="w-full px-3 py-2 border border-[#E5DBCB] text-sm"
                >
                  {CATEGORY_LABELS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="edit-spice" className="block text-xs font-medium text-[#1C1410] mb-1">
                  Spice Level
                </label>
                <select
                  id="edit-spice"
                  value={editingItem.spiceLevel}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      spiceLevel: Number(e.target.value) as SpiceLevel,
                    })
                  }
                  className="w-full px-3 py-2 border border-[#E5DBCB] text-sm"
                >
                  <option value={0}>0 · No Spice</option>
                  <option value={1}>1 · Mild</option>
                  <option value={2}>2 · Medium</option>
                  <option value={3}>3 · Fiery</option>
                </select>
              </div>

              <div className="flex flex-col justify-end gap-2 text-xs text-[#1C1410]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingItem.isVeg}
                    onChange={(e) => setEditingItem({ ...editingItem, isVeg: e.target.checked })}
                  />
                  Vegetarian dish
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingItem.available}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, available: e.target.checked })
                    }
                  />
                  Available today
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E5DBCB]">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 border border-[#E5DBCB] text-xs font-medium text-[#1C1410] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingItem}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#1C1410] text-[#FAF7F2] text-xs font-medium hover:bg-[#9A5A12] disabled:opacity-50 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                {savingItem ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
