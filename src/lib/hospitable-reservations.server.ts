/**
 * Hospitable reservation writes for direct (website) bookings.
 *
 *   create → POST /v2/reservations                (property_id goes in the body)
 *   cancel → POST /v2/reservations/{uuid}/cancel
 *
 * There is no /v2/properties/{uuid}/reservations endpoint. An earlier version
 * posted there and every booking silently failed to reach Hospitable.
 *
 * If a booking never reaches Hospitable, its dates stay open on Airbnb, VRBO
 * and Booking.com. So both calls return Hospitable's own error message when
 * they fail, and the owner emails show it.
 */

const HOSPITABLE_API = "https://public.api.hospitable.com/v2";
const TIMEOUT_MS = 15_000;

export type HospitableResult<T extends object = object> =
  | ({ ok: true } & T)
  | { ok: false; error: string };

function headers(apiKey: string): HeadersInit {
  return {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
}

/** Turns a failed response into one readable line, e.g. "HTTP 422 — check_in: dates unavailable". */
async function describeFailure(res: Response): Promise<string> {
  const raw = await res.text().catch(() => "");
  let detail = raw;
  try {
    const json = JSON.parse(raw) as {
      message?: string;
      errors?: Record<string, string[] | string>;
    };
    const fieldErrors = Object.entries(json.errors ?? {}).map(
      ([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(", ") : msgs}`,
    );
    detail = [json.message, ...fieldErrors].filter(Boolean).join(" · ") || raw;
  } catch {
    // Not JSON: keep the raw text.
  }
  detail = detail.replace(/\s+/g, " ").trim();
  if (detail.length > 300) detail = `${detail.slice(0, 300)}…`;
  return `HTTP ${res.status}${detail ? ` — ${detail}` : ""}`;
}

function describeError(err: unknown): string {
  if (err instanceof Error && err.name === "TimeoutError") {
    return `No response from Hospitable within ${TIMEOUT_MS / 1000}s`;
  }
  return err instanceof Error ? err.message : String(err);
}

export type CreateReservationInput = {
  propertyId: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  adults: number;
  pets: number;
  guest: { firstName: string; lastName: string; email: string };
  currency: string;
  // Amounts in cents, the minor-unit format the reservations API expects.
  accommodationCents: number;
  cleaningFeeCents: number;
  petFeeCents: number;
  taxCents: number;
  notes: string;
};

/**
 * Returns the new reservation's id, which the API needs to cancel it, and its
 * code, the short reference Hospitable shows on screen.
 */
export async function createHospitableReservation(
  input: CreateReservationInput,
  apiKey: string,
): Promise<HospitableResult<{ reservationId: string | null; reservationCode: string | null }>> {
  const body = {
    property_id: input.propertyId,
    check_in: input.checkIn,
    check_out: input.checkOut,
    guests: {
      adults: Math.max(1, input.adults),
      ...(input.pets > 0 ? { pets: input.pets } : {}),
    },
    guest: {
      first_name: input.guest.firstName,
      last_name: input.guest.lastName,
      email: input.guest.email,
    },
    language: "en",
    channel: "direct",
    notes: input.notes,
    financials: {
      currency: input.currency.toUpperCase(),
      accommodation: input.accommodationCents,
      ...(input.cleaningFeeCents > 0 ? { cleaning_fee: input.cleaningFeeCents } : {}),
      ...(input.petFeeCents > 0 ? { pet_fee: input.petFeeCents } : {}),
      ...(input.taxCents > 0 ? { pass_through_taxes: input.taxCents } : {}),
    },
  };

  try {
    const res = await fetch(`${HOSPITABLE_API}/reservations`, {
      method: "POST",
      headers: headers(apiKey),
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      const error = await describeFailure(res);
      console.error("Hospitable reservation creation failed", error);
      return { ok: false, error };
    }
    const json = (await res.json().catch(() => null)) as {
      data?: { id?: string; code?: string };
    } | null;
    const reservationId = json?.data?.id ?? null;
    const reservationCode = json?.data?.code ?? null;
    if (!reservationId) {
      console.warn("Hospitable reservation created but no id in response");
    }
    return { ok: true, reservationId, reservationCode };
  } catch (err) {
    const error = describeError(err);
    console.error("Hospitable reservation creation error", error);
    return { ok: false, error };
  }
}

/** Cancels a reservation this integration created, which reopens its dates on every channel. */
export async function cancelHospitableReservation(
  reservationId: string,
  initiatedBy: "guest" | "host",
  apiKey: string,
): Promise<HospitableResult> {
  try {
    const res = await fetch(
      `${HOSPITABLE_API}/reservations/${encodeURIComponent(reservationId)}/cancel`,
      {
        method: "POST",
        headers: headers(apiKey),
        body: JSON.stringify({ initiated_by: initiatedBy }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
    if (!res.ok) {
      const error = await describeFailure(res);
      console.error("Hospitable reservation cancel failed", reservationId, error);
      return { ok: false, error };
    }
    return { ok: true };
  } catch (err) {
    const error = describeError(err);
    console.error("Hospitable reservation cancel error", reservationId, error);
    return { ok: false, error };
  }
}
