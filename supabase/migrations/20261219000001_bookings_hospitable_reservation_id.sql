-- Links each direct booking to the reservation created for it in Hospitable,
-- so a guest cancellation can cancel that reservation and reopen the dates on
-- every channel. NULL means the booking never reached Hospitable (bookings
-- made before 2026-12-19, or a failed sync the owner was emailed about).
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS hospitable_reservation_id TEXT;
