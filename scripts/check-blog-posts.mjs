// Checks every blog post in src/content/blog before it is committed.
// Run from the repo root: node scripts/check-blog-posts.mjs
//
// It reads frontmatter with the same rules as parseFrontmatter in src/lib/blog.ts and reports:
// - missing title, description, publishDate or author, and a malformed publishDate
// - posts dated 2027 or later that don't fall on a Tuesday or Friday, lack tags, or share a date
// - links to listings, guides or blog posts that don't exist
// - links to a blog post that publishes after the linking post (it would 404 until then)
// - any mention of the removed Tampa home or of minimum stays
// It exits with code 1 if anything is wrong.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dir = path.join(root, "src/content/blog");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const listings = [...read("src/data/properties.ts").matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
const guides = [...read("src/data/guides.ts").matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
const pages = ["/", "/properties", "/blog", "/about", "/contact", "/reviews", "/map"];

function parseFrontmatter(raw) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!match) return null;
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const m = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!m) continue;
    const value = m[2].trim();
    const arr = /^\[(.*)\]$/.exec(value);
    data[m[1]] = arr
      ? arr[1].split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean)
      : value.replace(/^["']|["']$/g, "");
  }
  return { data, body: match[2] };
}

const posts = {};
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".md"))) {
  posts[file.slice(0, -3)] = parseFrontmatter(fs.readFileSync(path.join(dir, file), "utf8"));
}

const problems = [];
const byDate = {};
for (const [slug, post] of Object.entries(posts)) {
  if (!post) {
    problems.push(`${slug}: no frontmatter block`);
    continue;
  }
  const { data, body } = post;
  for (const key of ["title", "description", "publishDate", "author"]) {
    if (!data[key]) problems.push(`${slug}: missing ${key}`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.publishDate ?? "")) {
    problems.push(`${slug}: publishDate must be YYYY-MM-DD`);
  }
  if ((data.publishDate ?? "") >= "2027-01-01") {
    const day = new Date(`${data.publishDate}T12:00:00Z`).getUTCDay();
    if (day !== 2 && day !== 5) problems.push(`${slug}: ${data.publishDate} is not a Tuesday or Friday`);
    if (!Array.isArray(data.tags) || data.tags.length === 0) problems.push(`${slug}: no tags`);
    (byDate[data.publishDate] ??= []).push(slug);
  }
  for (const m of body.matchAll(/https:\/\/seaandcityrentals\.com(\/[^\s)"]*)?/g)) {
    const p = (m[1] ?? "/").replace(/[#?].*$/, "").replace(/\/$/, "") || "/";
    let hit;
    if ((hit = /^\/listings\/([^/]+)$/.exec(p))) {
      if (!listings.includes(hit[1])) problems.push(`${slug}: no listing called ${hit[1]}`);
    } else if ((hit = /^\/explore\/([^/]+)$/.exec(p))) {
      if (!guides.includes(hit[1])) problems.push(`${slug}: no guide called ${hit[1]}`);
    } else if ((hit = /^\/blog\/([^/]+)$/.exec(p))) {
      const target = posts[hit[1]];
      if (!target) problems.push(`${slug}: links to a post that doesn't exist: ${hit[1]}`);
      else if (target.data.publishDate > data.publishDate) {
        problems.push(`${slug}: links ${hit[1]}, which publishes later (${target.data.publishDate})`);
      }
    } else if (!pages.includes(p)) {
      problems.push(`${slug}: link to ${p} not checked; add it to pages if it's real`);
    }
  }
  if (/listings\/tampa\b|minimum stay|min(imum)?[- ]night/i.test(body)) {
    problems.push(`${slug}: mentions the removed Tampa home or minimum stays`);
  }
}
for (const [date, slugs] of Object.entries(byDate)) {
  if (slugs.length > 1) problems.push(`more than one post on ${date}: ${slugs.join(", ")}`);
}

console.log(`Checked ${Object.keys(posts).length} posts.`);
if (problems.length) {
  console.log(problems.map((p) => `- ${p}`).join("\n"));
  process.exit(1);
}
console.log("No problems found.");
