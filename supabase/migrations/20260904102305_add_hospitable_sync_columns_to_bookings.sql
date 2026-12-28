-- Applied directly to the live database on 2026-09-04 and recorded there under
-- this version, but never saved to the repo until 2026-12-28. Kept here,
-- unchanged, so the repo matches the live schema. Written by the booking sync
-- in src/lib/booking-fulfillment.server.ts.
alter table public.bookings
  add column if not exists hospitable_reservation_code text,
  add column if not exists hospitable_sync_error text;

comment on column public.bookings.hospitable_reservation_code is
  'Hospitable reservation code created for this booking; null means the calendar was never blocked.';
comment on column public.bookings.hospitable_sync_error is
  'Last error returned when creating the Hospitable reservation; null once the sync succeeds.';

create index if not exists bookings_missing_hospitable_idx
  on public.bookings (check_in)
  where hospitable_reservation_code is null;
