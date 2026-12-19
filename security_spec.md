# Security Specification — Shahi Pakwaan

## 1. Data Invariants
1. **Menu Integrity**: Only verified admins (`isAdmin()`) may create, update, or delete `/menuItems/{itemId}`. All guests may read menu items. Prices must stay between `10` and `15000` INR.
2. **PII Isolation**: `/slotAvailability/{slotDocId}` stores only `date`, `timeSlot`, `bookedGuests`, and `updatedAt`. Guest `name`, `phone`, `email`, and `specialRequests` reside strictly in `/reservations/{reservationId}` and `/contactInquiries/{inquiryId}`, which cannot be read or listed by non-admins.
3. **Atomic Slot Booking**: Every `/reservations/{reservationId}` `create` must occur in a batch that atomically increments `/slotAvailability/{slotDocId}` by exactly `incoming().guests`, keeping `bookedGuests <= 24` and `guests` between `1` and `12`.
4. **Immutable Reservation Fields**: When an admin updates a reservation, only `status` (`confirmed`, `seated`, `no-show`) and `updatedAt` may change.
5. **Email Verification Gate**: Admin privileges checking `request.auth.token.email` strictly require `request.auth.token.email_verified == true`.
6. **Strict Timestamps**: Every `createdAt` / `updatedAt` must equal `request.time`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Shadow Field on MenuItem**: Create `menuItems/x` with extra field `isAdmin: true`.
2. **Menu Edit by Guest**: Unauthenticated or non-admin update to `menuItems/raan_sikandari` price to `1`.
3. **Unverified Admin Email Spoof**: Signed-in user with `email: "niladri.kundu369@gmail.com"` and `email_verified: false` listing `/reservations`.
4. **PII Scrape Attempt**: Unauthenticated `list` or `get` on `/reservations`.
5. **Contact Inbox Scrape**: Unauthenticated `list` on `/contactInquiries`.
6. **Overcapacity Slot Attack**: Creating a reservation with `guests: 15` (exceeds max 12).
7. **Orphan Reservation (No Slot Batch)**: Creating `/reservations/{id}` without atomically updating `/slotAvailability/{slotDocId}`.
8. **Slot Tampering / Decrement**: Guest updating `/slotAvailability/{id}` to decrease `bookedGuests` to `0`.
9. **Spoofed Confirmation Status**: Guest creating a reservation with `status: "seated"`.
10. **Forged Timestamp**: Creating a contact inquiry with client-chosen `createdAt` instead of `request.time`.
11. **Path ID Poisoning**: Creating `/reservations/` with a 200-char or special-character document ID.
12. **Reservation Field Mutation**: Admin updating a reservation to alter `phone` or `confirmationCode` while changing `status`.
