import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { cancelHospitableReservation } from "@/lib/hospitable-reservations.server";
import { getOrCreateUnsubscribeToken, sendTemplateEmail } from "@/lib/send-template-email.server";
import type { BookingCancellationProps } from "@/lib/email-templates/booking-cancellation";
import type { BookingCancellationOwnerProps } from "@/lib/email-templates/booking-cancellation-owner";

const SUPABASE_URL = "https://bgollemualqrwfrxrmwx.supabase.co";
const OWNER_EMAIL = "mpopaj1988@gmail.com";

// Days-before-checkin threshold for a full refund.
const REFUND_WINDOW_DAYS = 5;

function adminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY not configured");
  return createClient(SUPABASE_URL, key);
}

function daysUntil(checkIn: string): number {
  const checkinMs = new Date(checkIn).setHours(0, 0, 0, 0);
  const todayMs = new Date().setHours(0, 0, 0, 0);
  return Math.ceil((checkinMs - todayMs) / (1000 * 60 * 60 * 24));
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatMoney(amount: number, currency: string): string {
  return `$${amount.toFixed(0)} ${currency.toUpperCase()}`;
}

/** Full refund of a Stripe payment. The idempotency key stops a retry from refunding twice. */
async function refundPayment(
  paymentIntentId: string | null,
  idempotencyKey: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!paymentIntentId)
    return { ok: false, error: "No Stripe payment is on record for this booking." };
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) return { ok: false, error: "STRIPE_SECRET_KEY is not set on the server." };
  try {
    const res = await fetch("https://api.stripe.com/v1/refunds", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "Idempotency-Key": idempotencyKey,
      },
      body: new URLSearchParams({ payment_intent: paymentIntentId }).toString(),
    });
    if (res.ok) return { ok: true };
    const err = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    const error = err?.error?.message ?? `HTTP ${res.status}`;
    console.error("Stripe refund failed", error);
    return { ok: false, error };
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    console.error("Stripe refund error", error);
    return { ok: false, error };
  }
}

export type BookingRecord = {
  id: string;
  stripe_payment_intent_id: string | null;
  property_slug: string;
  property_title: string;
  guest_email: string;
  guest_name: string | null;
  check_in: string;
  check_out: string;
  nights: number;
  total_amount: number;
  currency: string;
  status: string;
  cancel_token: string;
  created_at: string;
  hospitable_reservation_id?: string | null;
};

export const getBookingByToken = createServerFn({ method: "GET" })
  .inputValidator((data: { token: string }) => data)
  .handler(async ({ data }): Promise<BookingRecord | null> => {
    if (!data.token) return null;
    const sb = adminClient();
    const { data: row, error } = await sb
      .from("bookings")
      .select("*")
      .eq("cancel_token", data.token)
      .maybeSingle();
    if (error || !row) return null;
    return row as BookingRecord;
  });

export type CancelBookingResult = {
  ok: boolean;
  refunded: boolean;
  /** True when the guest is owed a refund that Stripe did not accept; the owner is alerted. */
  refundPending: boolean;
  refundAmount: string | null;
  error?: string;
};

export const cancelBooking = createServerFn({ method: "POST" })
  .inputValidator((data: { token: string }) => data)
  .handler(async ({ data }): Promise<CancelBookingResult> => {
    const fail = (error: string): CancelBookingResult => ({
      ok: false,
      refunded: false,
      refundPending: false,
      refundAmount: null,
      error,
    });
    if (!data.token) return fail("Invalid token");

    const sb = adminClient();
    const { data: found, error: fetchErr } = await sb
      .from("bookings")
      .select("*")
      .eq("cancel_token", data.token)
      .maybeSingle();
    if (fetchErr || !found) return fail("Booking not found");
    const row = found as BookingRecord;
    if (row.status !== "confirmed") return fail("Already cancelled");

    // Mark the booking cancelled first, and only if it is still confirmed, so a
    // double-click or a second tab can't run the refund twice.
    const { data: claimed, error: claimErr } = await sb
      .from("bookings")
      .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
      .eq("id", row.id)
      .eq("status", "confirmed")
      .select("id");
    if (claimErr) {
      console.error("Could not mark booking cancelled", row.id, claimErr);
      return fail("Could not cancel booking");
    }
    if (!claimed?.length) return fail("Already cancelled");

    const totalPaid = Number(row.total_amount);
    const days = daysUntil(row.check_in);

    // Refund, if the guest cancelled inside the free-cancellation window.
    let refundStatus: "refunded" | "not_eligible" | "failed" = "not_eligible";
    let refundError: string | undefined;
    if (days >= REFUND_WINDOW_DAYS) {
      const refund = await refundPayment(row.stripe_payment_intent_id, `booking-refund-${row.id}`);
      if (refund.ok) {
        refundStatus = "refunded";
        const { error: refundSaveErr } = await sb
          .from("bookings")
          .update({ refund_amount: totalPaid })
          .eq("id", row.id);
        if (refundSaveErr) console.error("Could not save refund amount", row.id, refundSaveErr);
      } else {
        refundStatus = "failed";
        refundError = refund.error;
      }
    }

    // Cancel the Hospitable reservation so the dates reopen on every channel.
    let hospitableStatus: "cancelled" | "failed" | "not_linked" = "not_linked";
    let hospitableError: string | undefined;
    const hospitableApiKey = process.env.HOSPITABLE_API_KEY;
    if (row.hospitable_reservation_id) {
      if (!hospitableApiKey) {
        hospitableStatus = "failed";
        hospitableError = "HOSPITABLE_API_KEY is not set on the server.";
      } else {
        const cancelled = await cancelHospitableReservation(
          row.hospitable_reservation_id,
          "guest",
          hospitableApiKey,
        );
        if (cancelled.ok) {
          hospitableStatus = "cancelled";
        } else {
          hospitableStatus = "failed";
          hospitableError = cancelled.error;
        }
      }
    }

    const refundAmount =
      refundStatus === "not_eligible" ? null : formatMoney(totalPaid, row.currency);

    // Tell the guest.
    try {
      const unsubscribeToken = await getOrCreateUnsubscribeToken(sb, row.guest_email);
      const guestProps: BookingCancellationProps = {
        guestName: row.guest_name ?? "Guest",
        propertyTitle: row.property_title,
        checkIn: formatDate(row.check_in),
        checkOut: formatDate(row.check_out),
        refundAmount: refundAmount ?? undefined,
        refundPending: refundStatus === "failed",
        unsubscribeUrl: `https://seaandcityrentals.com/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`,
      };
      await sendTemplateEmail(sb, {
        templateName: "booking-cancellation",
        to: row.guest_email,
        props: guestProps,
        idempotencyKey: `booking-cancel-${row.id}`,
        unsubscribeToken,
      });
    } catch (err) {
      console.error("cancellation email failed", err);
    }

    // Tell the owner what happened and anything left to do by hand.
    try {
      const ownerProps: BookingCancellationOwnerProps = {
        guestName: row.guest_name ?? "A guest",
        guestEmail: row.guest_email,
        propertyTitle: row.property_title,
        checkIn: formatDate(row.check_in),
        checkOut: formatDate(row.check_out),
        nights: row.nights,
        totalPaid: formatMoney(totalPaid, row.currency),
        daysBeforeCheckIn: Math.max(0, days),
        refundStatus,
        refundAmount: refundAmount ?? undefined,
        refundError,
        hospitableStatus,
        hospitableError,
        stripePaymentIntentId: row.stripe_payment_intent_id ?? undefined,
      };
      await sendTemplateEmail(sb, {
        templateName: "booking-cancellation-owner",
        to: OWNER_EMAIL,
        props: ownerProps,
        idempotencyKey: `booking-cancel-owner-${row.id}`,
      });
    } catch (err) {
      console.error("owner cancellation email failed", err);
    }

    return {
      ok: true,
      refunded: refundStatus === "refunded",
      refundPending: refundStatus === "failed",
      refundAmount,
    };
  });
