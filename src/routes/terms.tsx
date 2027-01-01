import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { CONTACT_EMAIL, PHONE, SITE_URL } from "@/data/properties";
import { MAX_PETS, PET_FEE_PER_PET } from "@/data/pets";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Booking Terms — Sea & City Rentals" },
      { name: "description", content: "Booking terms for direct stays with Sea & City Rentals: payment, cancellations, pets and house rules." },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/terms` }],
  }),
  component: Page,
});

const h2 = "mt-10 font-display text-2xl font-medium text-foreground";
const p = "mt-3 text-muted-foreground";

function Page() {
  return (
    <Layout>
      <section className="mx-auto max-w-3xl px-6 pb-20 pt-36 lg:px-10">
        <h1 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">Booking terms</h1>
        <p className="mt-3 text-sm text-muted-foreground">Last updated January 1, 2027</p>
        <p className={p}>
          These terms apply to stays booked directly on this website. Each home&apos;s page lists
          its own details, such as how many guests it sleeps and its check-in and check-out times.
        </p>
        <h2 className={h2}>Booking and payment</h2>
        <p className={p}>
          Your booking is confirmed once payment goes through and you receive our confirmation
          email. Payments are taken securely by Stripe.
        </p>
        <h2 className={h2}>Cancellations</h2>
        <p className={p}>
          You get a full refund if you cancel 5 or more days before check-in. There&apos;s no
          refund if you cancel within 5 days of arrival.
        </p>
        <h2 className={h2}>Pets</h2>
        <p className={p}>
          Pets are welcome at every home, up to {MAX_PETS} per stay, for ${PET_FEE_PER_PET} per pet
          per stay. Please add them when you book.
        </p>
        <h2 className={h2}>During your stay</h2>
        <ul className={`${p} list-disc space-y-2 pl-5`}>
          <li>No more guests than the home&apos;s page says it sleeps.</li>
          <li>No smoking indoors.</li>
          <li>Private pools have no lifeguard, so children must be watched by an adult at all times.</li>
          <li>Each home&apos;s own house rules, such as quiet hours, come with your booking confirmation.</li>
        </ul>
        <h2 className={h2}>Questions</h2>
        <p className={p}>
          Call or text {PHONE}, or email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-[var(--color-sea)] underline">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </section>
    </Layout>
  );
}
