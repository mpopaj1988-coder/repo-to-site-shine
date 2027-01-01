import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PropertyCard } from "@/components/site/PropertyCard";
import { properties, PHONE, SITE_URL } from "@/data/properties";
import { MAX_PETS, PET_FEE_PER_PET } from "@/data/pets";
import { getListingPricing, type Pricing } from "@/lib/hospitable.functions";
import { track } from "@/lib/analytics";

const PATH = "/clearwater-vacation-rentals";
const URL = `${SITE_URL}${PATH}`;
const TITLE = "Clearwater Vacation Rentals With Pools | Book Direct";
const DESCRIPTION =
  "Two pool homes near Clearwater Beach: a 4-bedroom in Clearwater that sleeps 14 and a 3-bedroom in Largo that sleeps 11. Heated pools, fire pits, pets welcome.";

const poolHomes = ["clearwater", "largo"]
  .map((slug) => properties.find((p) => p.slug === slug))
  .filter((p): p is (typeof properties)[number] => Boolean(p));
const heroHome = poolHomes[0];

const homeFacts = [
  {
    slug: "clearwater",
    name: "Clearwater pool home",
    rows: [
      ["Bedrooms and baths", "4 bedrooms, 2 bathrooms"],
      ["Sleeps", "14, with a bunk room for kids"],
      ["Outside", "Heated pool, fire pit, large fenced yard"],
      ["Clearwater Beach", "About 9 minutes by car"],
      ["Also nearby", "Clearwater Marine Aquarium (8 min), downtown Dunedin (10 min)"],
    ],
  },
  {
    slug: "largo",
    name: "Largo pool home",
    rows: [
      ["Bedrooms and baths", "3 bedrooms, 3 bathrooms"],
      ["Sleeps", "11"],
      ["Outside", "Heated pool with a waterfall, gazebo, fire pit, grill, fenced yard"],
      ["Indian Rocks Beach", "About 5 minutes by car"],
      ["Clearwater Beach", "About 13 minutes by car"],
    ],
  },
];

const faqs = [
  {
    q: "Are the pools heated?",
    a: "Yes, from November to May. A fee may apply for pool heat, and we can arrange it at other times if you ask before you book.",
  },
  {
    q: "How far are the homes from the beach?",
    a: "The Clearwater home is about 9 minutes by car from Clearwater Beach. The Largo home is about 5 minutes from Indian Rocks Beach and 13 minutes from Clearwater Beach.",
  },
  {
    q: "Which home is better for a big group?",
    a: "The Clearwater home sleeps up to 14 in 4 bedrooms. The Largo home sleeps 11 and has 3 full bathrooms, so mornings are easier.",
  },
  {
    q: "Are pets allowed?",
    a: `Yes, both homes welcome pets, up to ${MAX_PETS} per stay, for $${PET_FEE_PER_PET} per pet per stay when you book here. Both yards are fenced.`,
  },
  {
    q: "What time are check-in and check-out?",
    a: "Check-in starts at 4 PM and check-out is by 10 AM. You let yourself in with your own door code.",
  },
  {
    q: "Is there a lifeguard at the pool?",
    a: "No. Both pools are private, so children need an adult watching them at all times.",
  },
  {
    q: "What if we need to cancel?",
    a: "You get a full refund if you cancel 5 or more days before check-in. There's no refund within 5 days of arrival.",
  },
];

export const Route = createFileRoute("/clearwater-vacation-rentals")({
  staleTime: 5 * 60 * 1000,
  loader: async () => {
    const pricingMap: Record<string, Pricing> = {};
    await Promise.all(
      poolHomes.map(async (p) => {
        if (!p.hospitableId) return;
        try {
          pricingMap[p.slug] = await getListingPricing({ data: { id: p.hospitableId } });
        } catch {
          pricingMap[p.slug] = null;
        }
      }),
    );
    return { pricingMap };
  },
  head: () => {
    const image = heroHome.image.startsWith("http")
      ? heroHome.image
      : `${SITE_URL}${heroHome.image}`;
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESCRIPTION },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESCRIPTION },
        { property: "og:url", content: URL },
        { property: "og:type", content: "website" },
        { property: "og:image", content: image },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: TITLE },
        { name: "twitter:description", content: DESCRIPTION },
        { name: "twitter:image", content: image },
      ],
      links: [{ rel: "canonical", href: URL }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
              {
                "@type": "ListItem",
                position: 2,
                name: "Properties",
                item: `${SITE_URL}/properties`,
              },
              { "@type": "ListItem", position: 3, name: "Clearwater and Largo", item: URL },
            ],
          }),
        },
      ],
    };
  },
  component: PoolHomeRentals,
});

const h2Class = "font-display text-3xl font-medium tracking-tight sm:text-4xl";

function PoolHomeRentals() {
  const { pricingMap } = Route.useLoaderData();
  return (
    <Layout>
      <section className="relative overflow-hidden bg-[var(--color-deep)] text-white">
        <img
          src={heroHome.image}
          alt={heroHome.imageAlts[0]}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/65 to-black/55" />
        <div className="relative mx-auto max-w-7xl px-6 pb-20 pt-40 lg:px-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-[var(--color-gold)]">
            Clearwater and Largo, Florida
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-medium leading-tight tracking-tight sm:text-6xl">
            Clearwater Vacation Rentals With Heated Pools
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/90">
            Two family pool homes near the Gulf beaches, with fenced yards and fire pits. One sleeps
            14, the other 11.
          </p>
          <a
            href="#homes"
            className="mt-8 inline-block rounded-sm bg-[var(--color-gold)] px-7 py-3 text-xs font-semibold uppercase tracking-[0.25em] text-[var(--color-deep)] hover:brightness-105"
          >
            See the homes
          </a>
        </div>
      </section>

      <section id="homes" className="mx-auto max-w-7xl scroll-mt-6 px-6 py-20 lg:px-10">
        <h2 className={h2Class}>Our pool homes</h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          I&apos;m Nella, and my husband and I manage these homes ourselves. When you book here, you
          deal with us directly and skip the Airbnb service fee.
        </p>
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {poolHomes.map((p) => (
            <PropertyCard key={p.slug} p={p} pricing={pricingMap[p.slug]} />
          ))}
        </div>
      </section>

      <section className="bg-[var(--color-sand)]">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <h2 className={h2Class}>The two homes side by side</h2>
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            {homeFacts.map((h) => (
              <div key={h.slug}>
                <h3 className="font-display text-2xl font-medium">
                  <Link
                    to="/listings/$slug"
                    params={{ slug: h.slug }}
                    search={{ booking: undefined }}
                    className="text-[var(--color-sea)] underline"
                  >
                    {h.name}
                  </Link>
                </h3>
                <dl className="mt-5 divide-y divide-border border-y border-border">
                  {h.rows.map(([k, v]) => (
                    <div key={k} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-4">
                      <dt className="font-medium text-foreground">{k}</dt>
                      <dd className="text-muted-foreground">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          <p className="mt-10 max-w-3xl text-muted-foreground">
            Both homes are in quiet residential streets rather than a resort strip, so you get space,
            a private yard and free parking, and drive a few minutes to the sand. For beaches, food
            and things to do, see our{" "}
            <Link
              to="/explore/$slug"
              params={{ slug: "clearwater-beach" }}
              className="text-[var(--color-sea)] underline"
            >
              Clearwater Beach guide
            </Link>{" "}
            or{" "}
            <Link
              to="/blog/$slug"
              params={{ slug: "week48-largo-vs-clearwater-vacation" }}
              className="text-[var(--color-sea)] underline"
            >
              Largo vs Clearwater
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <h2 className={h2Class}>Smaller group?</h2>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            Our{" "}
            <Link to="/indian-rocks-beach-vacation-rentals" className="text-[var(--color-sea)] underline">
              Indian Rocks Beach homes
            </Link>{" "}
            sleep 6 each and are about a 5-minute walk from the sand. Our{" "}
            <Link to="/st-pete-vacation-rentals" className="text-[var(--color-sea)] underline">
              St. Pete homes
            </Link>{" "}
            are 5 minutes from downtown.
          </p>
        </div>
      </section>

      <section className="bg-[var(--color-sand)]">
        <div className="mx-auto max-w-3xl px-6 py-20 lg:px-10">
          <h2 className={h2Class}>Questions guests ask</h2>
          <dl className="mt-8 space-y-7">
            {faqs.map((f) => (
              <div key={f.q}>
                <dt className="font-display text-xl font-medium text-foreground">{f.q}</dt>
                <dd className="mt-2 text-muted-foreground">{f.a}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-12 flex flex-wrap gap-3">
            <a
              href="#homes"
              onClick={() => track("book_direct_click", { surface: "pool_rentals_page" })}
              className="rounded-sm bg-[var(--color-gold)] px-7 py-3 text-xs font-semibold uppercase tracking-[0.25em] text-[var(--color-deep)] hover:brightness-105"
            >
              Check dates
            </a>
            <a
              href={`tel:${PHONE.replace(/[^0-9]/g, "")}`}
              onClick={() => track("phone_click", { surface: "pool_rentals_page" })}
              className="rounded-sm border border-[var(--color-deep)] px-7 py-3 text-xs font-semibold uppercase tracking-[0.25em] text-[var(--color-deep)] hover:bg-[var(--color-deep)] hover:text-white"
            >
              Call or text {PHONE}
            </a>
          </div>
        </div>
      </section>
    </Layout>
  );
}
