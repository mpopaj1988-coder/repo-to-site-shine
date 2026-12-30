import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PropertyCard } from "@/components/site/PropertyCard";
import { properties, PHONE, SITE_URL } from "@/data/properties";
import { MAX_PETS, PET_FEE_PER_PET } from "@/data/pets";
import { getListingPricing, type Pricing } from "@/lib/hospitable.functions";
import { track } from "@/lib/analytics";

const PATH = "/indian-rocks-beach-vacation-rentals";
const URL = `${SITE_URL}${PATH}`;
const TITLE = "Indian Rocks Beach Vacation Rentals | Book Direct";
const DESCRIPTION =
  "Two Indian Rocks Beach vacation rentals about a 5-minute walk from the sand. 2 bedrooms, sleep 6, pet friendly, hot tub in season. Book direct with the host.";

const irbHomes = properties
  .filter((p) => p.location.startsWith("Indian Rocks Beach"))
  .sort((a, b) => a.slug.localeCompare(b.slug));
// Both homes share the same cover photo (one duplex), so show a different one on each card here.
const CARD_PHOTO: Record<string, number> = { "irb-a": 1, "irb-b": 2 };
const largoHome = properties.find((p) => p.slug === "largo");
const heroHome = irbHomes.find((p) => p.slug === "irb-a") ?? irbHomes[0];

const nearby = [
  { place: "Indian Rocks Beach sand", time: "About 5 minutes on foot" },
  { place: "Clearwater Marine Aquarium", time: "About 15 minutes by car" },
  { place: "Pier 60, Clearwater Beach", time: "About 20 minutes by car" },
  { place: "John's Pass Village & Boardwalk", time: "About 25 minutes by car" },
];

const faqs = [
  {
    q: "How far are the homes from the beach?",
    a: "Both are about a 5-minute walk from the sand. They sit side by side, so the walk is the same for either one.",
  },
  {
    q: "Can we book both homes for a bigger group?",
    a: "Yes. The two homes are the two sides of one duplex, so together they sleep up to 12, with a kitchen and two bathrooms on each side. Book each side for the same dates, or call us and we'll help you line them up.",
  },
  {
    q: "When is the hot tub open?",
    a: "From October to May. Summers here are too hot for it, so it's normally off from June through September. If you'd like it for a summer stay, ask before you book. A fee may apply.",
  },
  {
    q: "Are pets allowed?",
    a: `Yes, both homes welcome pets, up to ${MAX_PETS} per stay, for $${PET_FEE_PER_PET} per pet per stay. Pets aren't allowed on the beach itself: the city's fine is $500.`,
  },
  {
    q: "Is there parking at the homes?",
    a: "Yes, each home has parking out front, so you can leave the car and walk to the beach instead of paying for a beach parking space.",
  },
  {
    q: "What time are check-in and check-out?",
    a: "Check-in starts at 3 PM and check-out is by 11 AM. You let yourself in with your own door code.",
  },
  {
    q: "What if we need to cancel?",
    a: "You get a full refund if you cancel 5 or more days before check-in. There's no refund within 5 days of arrival.",
  },
];

export const Route = createFileRoute("/indian-rocks-beach-vacation-rentals")({
  staleTime: 5 * 60 * 1000,
  loader: async () => {
    const pricingMap: Record<string, Pricing> = {};
    await Promise.all(
      [...irbHomes, ...(largoHome ? [largoHome] : [])].map(async (p) => {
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
              { "@type": "ListItem", position: 3, name: "Indian Rocks Beach", item: URL },
            ],
          }),
        },
      ],
    };
  },
  component: IndianRocksBeachRentals,
});

const h2Class = "font-display text-3xl font-medium tracking-tight sm:text-4xl";

function IndianRocksBeachRentals() {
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
            Indian Rocks Beach, Florida
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-medium leading-tight tracking-tight sm:text-6xl">
            Indian Rocks Beach Vacation Rentals
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/90">
            Two homes, side by side, about a 5-minute walk from the sand. Each sleeps 6. Book both
            and bring 12.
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
        <h2 className={h2Class}>Our homes in Indian Rocks Beach</h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          I&apos;m Nella, and my husband and I manage these homes ourselves. When you book here, you
          deal with us directly and skip the Airbnb service fee.
        </p>
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {irbHomes.map((p) => (
            <PropertyCard
              key={p.slug}
              p={p}
              pricing={pricingMap[p.slug]}
              photo={CARD_PHOTO[p.slug]}
            />
          ))}
        </div>

        <h3 className="mt-14 font-display text-2xl font-medium">Which one should you pick?</h3>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          The size and location are the same: 2 bedrooms, 2 bathrooms, a sofa bed, a full kitchen,
          a washer and dryer, a deck with a grill, and beach gear to borrow. The difference is
          style. The{" "}
          <Link
            to="/listings/$slug"
            params={{ slug: "irb-a" }}
            search={{ booking: undefined }}
            className="text-[var(--color-sea)] underline"
          >
            first home
          </Link>{" "}
          is the playful one, with a neon-lit hot tub area and a LOVE wall for photos. The{" "}
          <Link
            to="/listings/$slug"
            params={{ slug: "irb-b" }}
            search={{ booking: undefined }}
            className="text-[var(--color-sea)] underline"
          >
            coastal home
          </Link>{" "}
          is softer, with rocking chairs on a sunny deck. Each side has its own hot tub. The two tub
          areas are next to each other with a wall between them, so you may hear your neighbors.
        </p>
      </section>

      <section className="bg-[var(--color-sand)]">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-2 lg:px-10">
          <div>
            <h2 className={h2Class}>Why stay in Indian Rocks Beach</h2>
            <p className="mt-4 text-muted-foreground">
              Indian Rocks Beach is a small Gulf town between Clearwater Beach and St. Pete Beach.
              There&apos;s no big resort strip. You get the same Gulf sunsets, 27 public beach
              access points along the shore, and a slower pace. Clearwater Beach is close enough for
              a day trip.
            </p>
            <p className="mt-4 text-muted-foreground">
              You can also get around without the car. The Suncoast Beach Trolley runs between
              Clearwater and St. Pete Beach, with several stops along Gulf Boulevard. For more about
              the town, read{" "}
              <Link
                to="/blog/$slug"
                params={{ slug: "week53-is-indian-rocks-beach-worth-visiting" }}
                className="text-[var(--color-sea)] underline"
              >
                Is Indian Rocks Beach worth visiting?
              </Link>{" "}
              or{" "}
              <Link
                to="/blog/$slug"
                params={{ slug: "week45-indian-rocks-beach-vs-clearwater-beach" }}
                className="text-[var(--color-sea)] underline"
              >
                how it compares with Clearwater Beach
              </Link>
              .
            </p>
          </div>
          <div>
            <h3 className="font-display text-2xl font-medium">How far is everything?</h3>
            <dl className="mt-5 divide-y divide-border border-y border-border">
              {nearby.map((n) => (
                <div key={n.place} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-4">
                  <dt className="font-medium text-foreground">{n.place}</dt>
                  <dd className="text-muted-foreground">{n.time}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
        <h2 className={h2Class}>Know before you go</h2>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="font-display text-xl font-medium">Beach parking is paid</h3>
            <p className="mt-2 text-muted-foreground">
              The city charges $4.50 an hour at its beach access spaces, 8 AM to 10 PM every day.
              Staying within walking distance saves you that. Check the{" "}
              <a
                href="https://indian-rocks-beach.com/residential-information/parking-information/"
                className="text-[var(--color-sea)] underline"
              >
                city&apos;s parking page
              </a>{" "}
              for current rates.
            </p>
          </div>
          <div>
            <h3 className="font-display text-xl font-medium">No dogs on the beach</h3>
            <p className="mt-2 text-muted-foreground">
              Your dog is welcome at our homes, but not on the sand. The nearest dog beaches are at
              Honeymoon Island State Park and Fort De Soto Park. See the{" "}
              <a
                href="https://indian-rocks-beach.com/our-community/visitors-welcome"
                className="text-[var(--color-sea)] underline"
              >
                city&apos;s visitor rules
              </a>
              .
            </p>
          </div>
          <div>
            <h3 className="font-display text-xl font-medium">Sea turtles nest here</h3>
            <p className="mt-2 text-muted-foreground">
              Nesting season runs May 1 to October 31. In the evening, knock down sandcastles and
              fill in holes so turtles can cross the beach.
            </p>
          </div>
        </div>
      </section>

      {largoHome && (
        <section className="border-t border-border">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 md:grid-cols-2 lg:px-10">
            <div>
              <h2 className={h2Class}>Need more room, or a pool?</h2>
              <p className="mt-4 text-muted-foreground">
                Our Largo home is about a 5-minute drive from Indian Rocks Beach. It has 3 bedrooms,
                3 bathrooms, a heated pool and a fire pit, and it sleeps 11 under one roof.
              </p>
            </div>
            <PropertyCard p={largoHome} pricing={pricingMap[largoHome.slug]} />
          </div>
        </section>
      )}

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
              onClick={() => track("book_direct_click", { surface: "irb_rentals_page" })}
              className="rounded-sm bg-[var(--color-gold)] px-7 py-3 text-xs font-semibold uppercase tracking-[0.25em] text-[var(--color-deep)] hover:brightness-105"
            >
              Check dates
            </a>
            <a
              href={`tel:${PHONE.replace(/[^0-9]/g, "")}`}
              onClick={() => track("phone_click", { surface: "irb_rentals_page" })}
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
