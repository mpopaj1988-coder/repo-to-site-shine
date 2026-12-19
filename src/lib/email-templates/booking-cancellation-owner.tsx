import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
  Row,
  Column,
} from "@react-email/components";
import type { TemplateEntry } from "./registry";

const SITE_NAME = "Sea & City Rentals";
const SITE_URL = "https://www.seaandcityrentals.com";

export interface BookingCancellationOwnerProps {
  guestName?: string;
  guestEmail?: string;
  propertyTitle?: string;
  checkIn?: string;
  checkOut?: string;
  nights?: number;
  totalPaid?: string;
  daysBeforeCheckIn?: number;
  /** 'refunded' = refund sent; 'not_eligible' = inside the no-refund window; 'failed' = guest is owed a refund */
  refundStatus?: "refunded" | "not_eligible" | "failed";
  refundAmount?: string;
  refundError?: string;
  /** 'cancelled' = dates reopened in Hospitable; 'failed' = cancel call failed; 'not_linked' = no Hospitable reservation on record */
  hospitableStatus?: "cancelled" | "failed" | "not_linked";
  hospitableError?: string;
  stripePaymentIntentId?: string;
}

const BookingCancellationOwnerEmail = ({
  guestName = "A guest",
  guestEmail = "—",
  propertyTitle = "Your Rental",
  checkIn = "—",
  checkOut = "—",
  nights = 1,
  totalPaid = "—",
  daysBeforeCheckIn,
  refundStatus = "not_eligible",
  refundAmount,
  refundError,
  hospitableStatus = "not_linked",
  hospitableError,
  stripePaymentIntentId,
}: BookingCancellationOwnerProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>
      Booking cancelled: {propertyTitle} · {checkIn} → {checkOut}
    </Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Text style={kicker}>Direct Booking Cancelled</Text>
          <Heading style={h1}>A guest cancelled their reservation</Heading>
        </Section>

        <Section style={body}>
          <Text style={text}>
            {guestName} cancelled their website booking
            {typeof daysBeforeCheckIn === "number"
              ? ` ${daysBeforeCheckIn} day${daysBeforeCheckIn !== 1 ? "s" : ""} before check-in`
              : ""}
            . Here are the details:
          </Text>

          <Section style={summaryBox}>
            <Text style={summaryTitle}>Cancelled Reservation</Text>
            <Row style={summaryRow}>
              <Column style={summaryLabel}>Property</Column>
              <Column style={summaryValue}>{propertyTitle}</Column>
            </Row>
            <Row style={summaryRow}>
              <Column style={summaryLabel}>Check-in</Column>
              <Column style={summaryValue}>{checkIn}</Column>
            </Row>
            <Row style={summaryRow}>
              <Column style={summaryLabel}>Check-out</Column>
              <Column style={summaryValue}>{checkOut}</Column>
            </Row>
            <Row style={summaryRow}>
              <Column style={summaryLabel}>Nights</Column>
              <Column style={summaryValue}>{nights}</Column>
            </Row>
            <Row style={summaryRow}>
              <Column style={summaryLabel}>Total paid</Column>
              <Column style={summaryValue}>{totalPaid}</Column>
            </Row>
            <Row style={summaryRow}>
              <Column style={summaryLabel}>Guest</Column>
              <Column style={summaryValue}>
                {guestName} · {guestEmail}
              </Column>
            </Row>
          </Section>

          {refundStatus === "refunded" && (
            <Section style={successBox}>
              <Text style={statusText}>
                ✓ Full refund of {refundAmount ?? totalPaid} sent to the guest automatically through
                Stripe.
              </Text>
            </Section>
          )}
          {refundStatus === "not_eligible" && (
            <Section style={neutralBox}>
              <Text style={statusText}>
                No refund. The guest cancelled less than 5 days before check-in, so under your
                policy you keep the payment.
              </Text>
            </Section>
          )}
          {refundStatus === "failed" && (
            <Section style={warningBox}>
              <Text style={statusText}>
                ⚠ <strong>Refund failed. The guest is owed {refundAmount ?? totalPaid}.</strong>{" "}
                Please refund it in your Stripe dashboard: open Payments, find this guest's payment,
                then click Refund. The guest was told their refund is being processed.
              </Text>
              {refundError && <Text style={reasonText}>Stripe said: {refundError}</Text>}
            </Section>
          )}

          {hospitableStatus === "cancelled" && (
            <Section style={successBox}>
              <Text style={statusText}>
                ✓ Reservation cancelled in Hospitable. These dates are open again on all your
                channels.
              </Text>
            </Section>
          )}
          {hospitableStatus === "failed" && (
            <Section style={warningBox}>
              <Text style={statusText}>
                ⚠ <strong>Could not cancel the reservation in Hospitable.</strong> Please cancel it
                there so the dates reopen: open Reservations, find this guest, then click Cancel.
              </Text>
              {hospitableError && (
                <Text style={reasonText}>Hospitable said: {hospitableError}</Text>
              )}
            </Section>
          )}
          {hospitableStatus === "not_linked" && (
            <Section style={warningBox}>
              <Text style={statusText}>
                ⚠ <strong>Hospitable was not updated.</strong> This booking was never added to
                Hospitable automatically. If you blocked these dates by hand, unblock them in your
                Hospitable calendar so they can be booked again.
              </Text>
            </Section>
          )}

          {stripePaymentIntentId && (
            <Text style={smallText}>Stripe payment: {stripePaymentIntentId}</Text>
          )}

          <Hr style={hr} />
          <Text style={footer}>
            {SITE_NAME} · {SITE_URL}
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
);

export const template = {
  component: BookingCancellationOwnerEmail,
  subject: (data: BookingCancellationOwnerProps) =>
    `Booking cancelled: ${data.propertyTitle ?? "Rental"} · ${data.checkIn ?? ""} → ${data.checkOut ?? ""}`,
  displayName: "Booking Cancellation (Owner)",
  to: "mpopaj1988@gmail.com",
  previewData: {
    guestName: "Jessica M.",
    guestEmail: "jessica@example.com",
    propertyTitle: "Waterfront 6BR | Heated Pool + Dock | Sleeps 15",
    checkIn: "June 15, 2026",
    checkOut: "June 22, 2026",
    nights: 7,
    totalPaid: "$3,850 USD",
    daysBeforeCheckIn: 21,
    refundStatus: "refunded",
    refundAmount: "$3,850 USD",
    hospitableStatus: "cancelled",
    stripePaymentIntentId: "pi_abc123",
  },
} satisfies TemplateEntry;

const main = { backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif" };
const container = { maxWidth: "560px", margin: "0 auto" };
const header = { backgroundColor: "#1A3A4A", padding: "28px", textAlign: "center" as const };
const kicker = {
  fontSize: "11px",
  letterSpacing: "0.3em",
  textTransform: "uppercase" as const,
  color: "#C9A84C",
  margin: "0 0 10px",
};
const h1 = { fontSize: "24px", color: "#ffffff", margin: "0", lineHeight: "1.2" };
const body = { padding: "28px" };
const text = { fontSize: "15px", color: "#333333", lineHeight: "1.6", margin: "0 0 16px" };
const summaryBox = {
  border: "1px solid #e5e5e5",
  borderRadius: "6px",
  padding: "20px",
  backgroundColor: "#F9F6F0",
  margin: "20px 0",
};
const summaryTitle = {
  fontSize: "11px",
  letterSpacing: "0.25em",
  textTransform: "uppercase" as const,
  color: "#1A3A4A",
  margin: "0 0 14px",
};
const summaryRow = { margin: "0 0 8px" };
const summaryLabel = { fontSize: "13px", color: "#888", width: "120px" };
const summaryValue = { fontSize: "13px", color: "#333" };
const successBox = {
  border: "1px solid #22c55e",
  borderRadius: "6px",
  padding: "14px 18px",
  backgroundColor: "#f0fdf4",
  margin: "20px 0",
};
const neutralBox = {
  border: "1px solid #e5e5e5",
  borderRadius: "6px",
  padding: "14px 18px",
  backgroundColor: "#fafafa",
  margin: "20px 0",
};
const warningBox = {
  border: "1px solid #f59e0b",
  borderRadius: "6px",
  padding: "14px 18px",
  backgroundColor: "#fffbeb",
  margin: "20px 0",
};
const statusText = { fontSize: "13px", color: "#333", margin: "0", lineHeight: "1.5" };
const reasonText = { fontSize: "12px", color: "#92400e", margin: "8px 0 0", lineHeight: "1.5" };
const smallText = { fontSize: "12px", color: "#999", margin: "0 0 4px" };
const hr = { borderColor: "#e5e5e5", margin: "24px 0 16px" };
const footer = { fontSize: "12px", color: "#999", margin: "0" };
