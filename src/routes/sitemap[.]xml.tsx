import { createFileRoute } from "@tanstack/react-router";
import { properties } from "@/data/properties";
import { guides } from "@/data/guides";
import { getPostsForSitemap } from "@/lib/blog";

const SITE = "https://www.seaandcityrentals.com";

// Only blog posts carry <lastmod>, taken from their publish or "updated" date. Other pages leave
// it out: a date that changes every day teaches Google to ignore the field.
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () => {
        const staticPaths = [
          "/",
          "/properties",
          "/indian-rocks-beach-vacation-rentals",
          "/st-pete-vacation-rentals",
          "/clearwater-vacation-rentals",
          "/about",
          "/contact",
          "/explore",
          "/reviews",
          "/blog",
          "/map",
          "/privacy",
          "/terms",
        ];
        const urls = [
          ...staticPaths.map(
            (p) =>
              `<url><loc>${SITE}${p}</loc><changefreq>weekly</changefreq><priority>${p === "/" ? "1.0" : "0.7"}</priority></url>`,
          ),
          ...properties.map(
            (p) =>
              `<url><loc>${SITE}/listings/${p.slug}</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>`,
          ),
          ...guides.map(
            (g) =>
              `<url><loc>${SITE}/explore/${g.slug}</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>`,
          ),
          ...getPostsForSitemap().map(
            ({ slug, lastmod }) =>
              `<url><loc>${SITE}/blog/${slug}</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>`,
          ),
        ];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`;
        return new Response(xml, { headers: { "Content-Type": "application/xml" } });
      },
    },
  },
});
