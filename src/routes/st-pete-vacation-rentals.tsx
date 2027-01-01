import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PropertyCard } from "@/components/site/PropertyCard";
import { properties, PHONE, SITE_URL } from "@/data/properties";
import { MAX_PETS, PET_FEE_PER_PET } from "@/data/pets";
import { getListingPricing, type Pricing } from "@/lib/hospitable.functions";
import { track } from "@/lib/analytics";

const PATH = "/st-pete-vacation-rentals";
const URL = `${SITE_URL}${PATH}`;
const TITLE = "St. Pete Vacation Rentals Near Downtown | Book Direct";
const DESCRIPTION =
  "Four St. Pete vacation rentals by Crescent Lake, 5 minutes from downtown, with free parking and pets welcome. Two have a private hot tub. Book direct.";

const ORDER = ["stpete-sunsoaked", "stpete-modern", "stpete-hottub", "stpete-patio"];
const stpeteHomes = properties
  .filter((p) => p.location.startsWith("St. Petersburg"))
  .sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug));
const heroHome = stpeteHomes.find((p) => p.slug === "stpete-sunsoaked") ?? stpeteHomes[0];

const nearby = [
  { place: "Crescent Lake Park", time: "About 3 minutes on foot" },
  { place: "Downtown St. Pete and Beach Drive", time: "About 5 minutes by car" },
  { place: "St. Pete Pier", time: "About 8 minutes by car" },
  { place: "The Dalí Museum", time: "About 10 minutes by car" },
  { place: "St. Pete Beach", time: "About 13 to 15 minutes by car" },
];

const faqs = [
  {
    q: "How far are the homes from downtown St. Pete?",
    a: "About a mile, or a 5-minute drive. Crescent Lake Park is about a 3-minute walk, and there are restaurants and coffee shops within walking distance.",
  },
  {
    q: "How far is the beach?",
    a: "St. Pete Beach is about 13 to 15 minutes by car.",
  },
  {
    q: "Is there parking?",
    a: "Yes. Each home has one parking spot at the building, and there's free street parking nearby, which is rare this close to downtown.",
  },
  {
    q: "Can we book more than one home for a group?",
    a: "Yes. All four homes are in the same building, so friends or family can stay next to each other. Book each one for the same dates, or call us and we'll help you line them up.",
  },
  {
    q: "Are pets allowed?",
    a: `Yes, all four homes welcome pets, up to ${MAX_PETS} per stay, for $${PET_FEE_PER_PET} per pet per stay when you book here.`,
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

export const Route = createFileRoute("/st-pete-vacation-rentals")({
  staleTime: 5 * 60 * 1000,
  loader: async () => {
    const pricingMap: Record<string, Pricing> = {};
    await Promise.all(
      stpeteHomes.map(async (p) => {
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
              { "@type": "ListItem", position: 3, name: "St. Petersburg", item: URL },
            ],
          }),
        },
      ],
    };
  },
  component: StPeteRentals,
});

const h2Class = "font-display text-3xl font-medium tracking-tight sm:text-4xl";

function StPeteRentals() {
  const { pricingMap } = Route.useLoaderData();
  const link = (slug: string, text: string) => (
    <Link
      to="/listings/$slug"
      params={{ slug }}
      search={{ booking: undefined }}
      className="text-[var(--color-sea)] underline"
    >
      {text}
    </Link>
  );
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
            St. Petersburg, Florida
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-medium leading-tight tracking-tight sm:text-6xl">
            St. Pete Vacation Rentals Near Downtown
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/90">
            Four homes in one building by Crescent Lake, 5 minutes from downtown. Free parking, and
            pets are welcome.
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
        <h2 className={h2Class}>Our homes in St. Pete</h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          I&apos;m Nella, and my husband and I manage these homes ourselves. When you book here, you
          deal with us directly and skip the Airbnb service fee.
        </p>
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {stpeteHomes.map((p) => (
            <PropertyCard key={p.slug} p={p} pricing={pricingMap[p.slug]} />
          ))}
        </div>

        <h3 className="mt-14 font-display text-2xl font-medium">Which one should you pick?</h3>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          For a family or a group of friends, the {link("stpete-sunsoaked", "two-bedroom condo")} is
          the largest, with two king beds and a sofa bed for up to 6. For two people, the{" "}
          {link("stpete-modern", "one-bedroom with a private balcony")} is the quiet choice. If you
          want a hot tub, the {link("stpete-hottub", "hot tub bungalow")} has its own tub and a
          fenced patio with a grill. The {link("stpete-patio", "art-filled top-floor one-bedroom")} has a
          private hot tub and fenced yard too, plus a dartboard game room. Both sleep 4.
          Every home has a full kitchen, fast Wi-Fi and a smart TV.
        </p>
      </section>

      <section className="bg-[var(--color-sand)]">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-2 lg:px-10">
          <div>
            <h2 className={h2Class}>Why stay near Crescent Lake</h2>
            <p className="mt-4 text-muted-foreground">
              The homes sit in a quiet, residential part of St. Pete, a few minutes&apos; walk from
              Crescent Lake Park. You&apos;re close enough to downtown for dinner on Beach Drive or a
              night out on Central Avenue, without the noise of staying in the middle of it.
            </p>
            <p className="mt-4 text-muted-foreground">
              For a beach day, the{" "}
              <a href="https://psta.net/sunrunner" className="text-[var(--color-sea)] underline">
                SunRunner
              </a>{" "}
              rapid bus runs between downtown St. Pete and St. Pete Beach every 15 minutes during
              the day. For where to eat and what to do, see our{" "}
              <Link
                to="/explore/$slug"
                params={{ slug: "st-petersburg" }}
                className="text-[var(--color-sea)] underline"
              >
                St. Petersburg guide
              </Link>{" "}
              or{" "}
              <Link
                to="/blog/$slug"
                params={{ slug: "week6-where-to-eat-st-pete" }}
                className="text-[var(--color-sea)] underline"
              >
                where to eat in St. Pete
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

      <section className="border-t border-border">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <h2 className={h2Class}>Want to be on the beach instead?</h2>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            Our{" "}
            <Link to="/indian-rocks-beach-vacation-rentals" className="text-[var(--color-sea)] underline">
              Indian Rocks Beach homes
            </Link>{" "}
            are about a 5-minute walk from the sand, and our{" "}
            <Link to="/clearwater-vacation-rentals" className="text-[var(--color-sea)] underline">
              pool homes in Clearwater and Largo
            </Link>{" "}
            sleep up to 14.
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
              onClick={() => track("book_direct_click", { surface: "stpete_rentals_page" })}
              className="rounded-sm bg-[var(--color-gold)] px-7 py-3 text-xs font-semibold uppercase tracking-[0.25em] text-[var(--color-deep)] hover:brightness-105"
            >
              Check dates
            </a>
            <a
              href={`tel:${PHONE.replace(/[^0-9]/g, "")}`}
              onClick={() => track("phone_click", { surface: "stpete_rentals_page" })}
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
