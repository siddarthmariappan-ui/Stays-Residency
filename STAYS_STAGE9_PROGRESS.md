# STAYS — Stage 9 progress (frontend prototype)

## Added
- Booking confirmation/receipt route: `/booking-confirmation/:bookingId`.
- Booking record creation after the existing Google sign-in return flow.
- Unique STAYS booking reference and browser-local booking history (`localStorage`).
- Receipt layout using the approved forest-green / warm-ivory visual direction.
- Property, guest, date, duration, and estimated price breakdown.
- Print-friendly receipt; users can choose “Save as PDF” in the browser print dialog.
- QR image points to the booking verification route; verification currently checks this browser's local storage.

## Important prototype limitations
- This is not a production booking confirmation yet. Records are stored only in the current browser.
- No server-side availability lock, payment capture, database persistence, email, or secure QR verification is connected.
- Fees/taxes remain an estimate. Do not treat the displayed amount as a final tax calculation.
- QR image currently uses an external QR image service; replace with server-generated QR codes before production.

## Next
1. Add guest count controls and validate capacity.
2. Add backend/database booking creation and availability locking.
3. Replace browser-only verification with a secure server endpoint.
4. Connect real receipt PDF generation and payment status when payment integration is approved.
