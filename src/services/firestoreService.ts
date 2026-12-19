import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { SEED_MENU_ITEMS } from '../data/restaurantData';
import {
  ContactInquiryInput,
  MenuCategory,
  MenuItem,
  ReservationRecord,
  ReservationStatus,
  SlotAvailability,
} from '../types';
import { buildSlotDocId, generateConfirmationCode } from '../utils/restaurantLogic';

const IMAGE_BY_ID = new Map<string, string>(
  SEED_MENU_ITEMS.filter((item) => item.image).map((item) => [item.id, item.image as string]),
);

export async function fetchMenuItems(): Promise<{ items: MenuItem[]; fromDatabase: boolean }> {
  const path = 'menuItems';
  try {
    const q = query(
      collection(db, path),
      where('category', 'in', ['starters', 'mains', 'breads', 'desserts', 'drinks']),
      limit(100),
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: SEED_MENU_ITEMS, fromDatabase: false };
    }
    const items: MenuItem[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name ?? ''),
        description: String(data.description ?? ''),
        category: data.category as MenuCategory,
        price: Number(data.price ?? 0),
        isVeg: Boolean(data.isVeg),
        spiceLevel: (Number(data.spiceLevel ?? 0) as 0 | 1 | 2 | 3),
        isSignature: Boolean(data.isSignature),
        available: Boolean(data.available),
        sortOrder: Number(data.sortOrder ?? 99),
        image: IMAGE_BY_ID.get(d.id),
      };
    });
    items.sort((a, b) => a.sortOrder - b.sortOrder);
    return { items, fromDatabase: true };
  } catch (error) {
    console.warn('Falling back to default menu catalog:', error);
    return { items: SEED_MENU_ITEMS, fromDatabase: false };
  }
}

export async function seedMenuItemsToDatabase(): Promise<number> {
  const sentinelRef = doc(db, 'seedMeta', 'menuSeeded');
  try {
    const sentinelSnap = await getDoc(sentinelRef);
    if (sentinelSnap.exists() && sentinelSnap.data()?.seeded === true) {
      return Number(sentinelSnap.data()?.itemCount ?? SEED_MENU_ITEMS.length);
    }

    const batch = writeBatch(db);
    for (const item of SEED_MENU_ITEMS) {
      const itemRef = doc(db, 'menuItems', item.id);
      batch.set(itemRef, {
        id: item.id,
        name: item.name.slice(0, 80),
        description: item.description.slice(0, 280),
        category: item.category,
        price: Number(item.price),
        isVeg: Boolean(item.isVeg),
        spiceLevel: item.spiceLevel,
        isSignature: Boolean(item.isSignature),
        available: Boolean(item.available),
        sortOrder: item.sortOrder,
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(sentinelRef, {
      seeded: true,
      itemCount: SEED_MENU_ITEMS.length,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    return SEED_MENU_ITEMS.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'menuItems');
  }
}

export async function updateMenuItemRecord(item: MenuItem): Promise<void> {
  const path = `menuItems/${item.id}`;
  try {
    const ref = doc(db, 'menuItems', item.id);
    await updateDoc(ref, {
      name: item.name.trim().slice(0, 80),
      description: item.description.trim().slice(0, 280),
      category: item.category,
      price: Math.max(10, Math.min(15000, Math.round(Number(item.price)))),
      isVeg: Boolean(item.isVeg),
      spiceLevel: item.spiceLevel,
      isSignature: Boolean(item.isSignature),
      available: Boolean(item.available),
      sortOrder: item.sortOrder,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchSlotAvailabilityForDate(date: string): Promise<SlotAvailability[]> {
  const path = 'slotAvailability';
  try {
    const q = query(collection(db, path), where('date', '==', date), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        date: String(data.date),
        timeSlot: String(data.timeSlot),
        bookedGuests: Number(data.bookedGuests ?? 0),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createReservationWithSlotLock(input: {
  date: string;
  timeSlot: string;
  guests: number;
  name: string;
  phone: string;
  specialRequests: string;
}): Promise<ReservationRecord> {
  const slotDocId = buildSlotDocId(input.date, input.timeSlot);
  const confirmationCode = generateConfirmationCode();
  const reservationId = `${slotDocId}_${confirmationCode.replace('SP-', '').toLowerCase()}`;

  const slotRef = doc(db, 'slotAvailability', slotDocId);
  const resRef = doc(db, 'reservations', reservationId);

  try {
    await runTransaction(db, async (tx) => {
      const slotSnap = await tx.get(slotRef);
      const currentBooked = slotSnap.exists() ? Number(slotSnap.data().bookedGuests ?? 0) : 0;
      const nextBooked = currentBooked + input.guests;

      if (nextBooked > 24) {
        throw new Error('This time slot can no longer accommodate your party size. Please pick another slot.');
      }

      if (slotSnap.exists()) {
        tx.update(slotRef, {
          bookedGuests: nextBooked,
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.set(slotRef, {
          date: input.date,
          timeSlot: input.timeSlot,
          bookedGuests: nextBooked,
          updatedAt: serverTimestamp(),
        });
      }

      tx.set(resRef, {
        confirmationCode,
        date: input.date,
        timeSlot: input.timeSlot,
        slotDocId,
        guests: input.guests,
        name: input.name.trim().slice(0, 80),
        phone: input.phone.trim().slice(0, 20),
        specialRequests: input.specialRequests.trim().slice(0, 300),
        status: 'confirmed',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    return {
      id: reservationId,
      confirmationCode,
      date: input.date,
      timeSlot: input.timeSlot,
      slotDocId,
      guests: input.guests,
      name: input.name.trim(),
      phone: input.phone.trim(),
      specialRequests: input.specialRequests.trim(),
      status: 'confirmed',
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes('can no longer accommodate')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, `reservations/${reservationId}`);
  }
}

export async function fetchReservationsForDate(date: string): Promise<ReservationRecord[]> {
  const path = 'reservations';
  try {
    const q = query(collection(db, path), where('date', '==', date), limit(100));
    const snap = await getDocs(q);
    const list: ReservationRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        confirmationCode: String(data.confirmationCode ?? ''),
        date: String(data.date ?? ''),
        timeSlot: String(data.timeSlot ?? ''),
        slotDocId: String(data.slotDocId ?? ''),
        guests: Number(data.guests ?? 1),
        name: String(data.name ?? ''),
        phone: String(data.phone ?? ''),
        specialRequests: String(data.specialRequests ?? ''),
        status: (data.status as ReservationStatus) ?? 'confirmed',
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
    });
    list.sort((a, b) => a.timeSlot.localeCompare(b.timeSlot) || a.name.localeCompare(b.name));
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateReservationStatus(
  reservationId: string,
  status: ReservationStatus,
): Promise<void> {
  const path = `reservations/${reservationId}`;
  try {
    await updateDoc(doc(db, 'reservations', reservationId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitContactInquiry(input: ContactInquiryInput): Promise<void> {
  const inquiryId = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `contactInquiries/${inquiryId}`;
  try {
    await setDoc(doc(db, 'contactInquiries', inquiryId), {
      name: input.name.trim().slice(0, 80),
      email: input.email.trim().slice(0, 120),
      message: input.message.trim().slice(0, 1000),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
