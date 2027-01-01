import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { CONTACT_EMAIL, PHONE, SITE_URL } from "@/data/properties";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Sea & City Rentals" },
      { name: "description", content: "What Sea & City Rentals collects when you book or browse, how it's used, and how to ask for it to be changed or deleted." },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/privacy` }],
  }),
  component: Page,
});

const h2 = "mt-10 font-display text-2xl font-medium text-foreground";
const p = "mt-3 text-muted-foreground";

function Page() {
  return (
    <Layout>
      <section className="mx-auto max-w-3xl px-6 pb-20 pt-36 lg:px-10">
        <h1 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">Privacy policy</h1>
        <p className="mt-3 text-sm text-muted-foreground">Last updated January 1, 2027</p>
        <p className={p}>
          Sea &amp; City Rentals is run by Nella and her husband. This page explains what we collect
          when you use this website, why, and what you can ask us to do with it.
        </p>
        <h2 className={h2}>What we collect</h2>
        <ul className={`${p} list-disc space-y-2 pl-5`}>
          <li>
            <strong>When you book:</strong> your name, email address, phone number, stay dates,
            number of guests and pets, and anything you write to us.
          </li>
          <li>
            <strong>When you sign up or ask for a code:</strong> your email address, and your
            consent to hear from us.
          </li>
          <li>
            <strong>When you open a home&apos;s Wi-Fi and house guide:</strong> your email address.
          </li>
          <li>
            <strong>When you browse:</strong> Google Analytics records pages visited, the device and
            browser used and roughly where the visit came from, using cookies.
          </li>
        </ul>
        <h2 className={h2}>How we use it</h2>
        <p className={p}>
          We use it to confirm and manage your stay, answer your questions, send the emails you
          asked for, and see which pages of the site are useful. We don&apos;t sell your
          information.
        </p>
        <h2 className={h2}>Who else handles it</h2>
        <p className={p}>
          A few services do this work for us: Stripe takes card payments, so we never see your full
          card number; Hospitable manages our bookings and calendars; our email providers send
          booking and marketing emails; and Google Analytics measures visits. Each handles your
          information only to provide its service.
        </p>
        <h2 className={h2}>Emails</h2>
        <p className={p}>
          Every marketing email has an unsubscribe link, and you can stop them at any time.
          Booking emails about a stay you made are sent either way.
        </p>
        <h2 className={h2}>Your choices</h2>
        <p className={p}>
          To see, correct or delete the information we hold about you, email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-[var(--color-sea)] underline">
            {CONTACT_EMAIL}
          </a>{" "}
          or call or text {PHONE}. You can also block cookies in your browser settings.
        </p>
      </section>
    </Layout>
  );
}
