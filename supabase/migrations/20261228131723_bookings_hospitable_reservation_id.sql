-- Links each direct booking to the reservation created for it in Hospitable,
-- so a guest cancellation can cancel that reservation and reopen the dates on
-- every channel. NULL means the booking never reached Hospitable automatically:
-- it was made before this sync worked, or the sync failed (the reason is in
-- hospitable_sync_error, and the owner was emailed it).
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS hospitable_reservation_id TEXT;

COMMENT ON COLUMN public.bookings.hospitable_reservation_id IS
  'Hospitable reservation UUID created for this booking; the API needs it to cancel the reservation. hospitable_reservation_code holds the short code Hospitable shows.';
