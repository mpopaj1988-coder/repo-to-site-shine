/**
 * Render a registered email template and send it right away: through Lovable
 * if LOVABLE_API_KEY is set, else Resend, else the transactional queue. Every
 * send is recorded in email_send_log. This is the same delivery order booking
 * fulfillment uses.
 */

import * as React from "react";
import { render } from "@react-email/components";
import { sendLovableEmail } from "@lovable.dev/email-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import { sendResendEmail } from "@/lib/resend-email";
import { TEMPLATES } from "@/lib/email-templates/registry";

const SITE_NAME = "Sea & City Rentals";
const FROM_DOMAIN = "seaandcityrentals.com";
const SENDER_DOMAIN = "notify.seaandcityrentals.com";

function genToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Returns the guest's unsubscribe token, creating a fresh one if none is usable. */
export async function getOrCreateUnsubscribeToken(
  sb: SupabaseClient,
  email: string,
): Promise<string> {
  const { data: existing } = await sb
    .from("email_unsubscribe_tokens")
    .select("token, used_at")
    .eq("email", email)
    .maybeSingle();
  if (existing?.token && !existing.used_at) return existing.token;
  const token = genToken();
  await sb.from("email_unsubscribe_tokens").upsert({ email, token }, { onConflict: "email" });
  return token;
}

export async function sendTemplateEmail(
  sb: SupabaseClient,
  opts: {
    templateName: string;
    to: string;
    /** The template's props object, e.g. a BookingCancellationProps. */
    props: object;
    idempotencyKey: string;
    unsubscribeToken?: string;
  },
): Promise<void> {
  const template = TEMPLATES[opts.templateName];
  if (!template) throw new Error(`Unknown email template: ${opts.templateName}`);

  const props = opts.props as Record<string, unknown>;
  const element = React.createElement(template.component, props);
  const html = await render(element);
  const text = await render(element, { plainText: true });
  const subject =
    typeof template.subject === "function" ? template.subject(props) : template.subject;
  const from = `${SITE_NAME} <noreply@${FROM_DOMAIN}>`;
  const messageId = crypto.randomUUID();
  const unsubscribe = opts.unsubscribeToken ? { unsubscribe_token: opts.unsubscribeToken } : {};

  const lovableApiKey = process.env.LOVABLE_API_KEY;
  const resendApiKey = process.env.RESEND_API_KEY;

  if (lovableApiKey) {
    await sendLovableEmail(
      {
        to: opts.to,
        from,
        sender_domain: SENDER_DOMAIN,
        subject,
        html,
        text,
        purpose: "transactional",
        label: opts.templateName,
        idempotency_key: opts.idempotencyKey,
        message_id: messageId,
        ...unsubscribe,
      },
      { apiKey: lovableApiKey, sendUrl: process.env.LOVABLE_SEND_URL },
    );
  } else if (resendApiKey) {
    await sendResendEmail(
      {
        to: opts.to,
        from,
        subject,
        html,
        text,
        reply_to: `vacation@${FROM_DOMAIN}`,
        idempotency_key: opts.idempotencyKey,
        message_id: messageId,
        ...unsubscribe,
      },
      { apiKey: resendApiKey },
    );
  } else {
    await sb.from("email_send_log").insert({
      message_id: messageId,
      template_name: opts.templateName,
      recipient_email: opts.to,
      status: "pending",
    });
    await sb.rpc("enqueue_email", {
      queue_name: "transactional_emails",
      payload: {
        message_id: messageId,
        to: opts.to,
        from,
        sender_domain: SENDER_DOMAIN,
        subject,
        html,
        text,
        purpose: "transactional",
        label: opts.templateName,
        idempotency_key: opts.idempotencyKey,
        queued_at: new Date().toISOString(),
        ...unsubscribe,
      },
    });
    return;
  }

  await sb.from("email_send_log").insert({
    message_id: messageId,
    template_name: opts.templateName,
    recipient_email: opts.to,
    status: "sent",
  });
}
