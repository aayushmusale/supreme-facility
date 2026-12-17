/**
 * SEO audit for a running server. Reads /sitemap.xml, fetches every page and checks the basics.
 *
 *   npm run build && ALLOW_INDEXING=true npx next start -p 3055
 *   npm run seo:audit            (defaults to http://localhost:3055)
 *   npm run seo:audit -- http://localhost:3000
 *
 * Errors exit with code 1. Warnings do not. Build with ALLOW_INDEXING=true or every page reports noindex.
 */
const base = (process.argv[2] ?? "http://localhost:3055").replace(/\/$/, "");

const errors = [];
const warnings = [];
const err = (url, msg) => errors.push(`${url}  ${msg}`);
const warn = (url, msg) => warnings.push(`${url}  ${msg}`);

const text = async (url) => {
  const res = await fetch(url, { redirect: "manual" });
  return { status: res.status, body: await res.text() };
};

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const meta = (html, attr, name) => {
  const tag = html.match(new RegExp(`<meta[^>]+${attr}="${name}"[^>]*>`, "i"))?.[0];
  return tag ? decode(tag.match(/content="([^"]*)"/i)?.[1] ?? "") : undefined;
};

const sitemap = await text(`${base}/sitemap.xml`);
if (sitemap.status !== 200) {
  console.error(`Cannot read ${base}/sitemap.xml (status ${sitemap.status}). Is the server running with ALLOW_INDEXING=true?`);
  process.exit(1);
}
const paths = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);

const titles = new Map();
const descriptions = new Map();

for (const path of paths) {
  const url = path;
  const { status, body: html } = await text(`${base}${path}`);
  if (status !== 200) {
    err(url, `status ${status}`);
    continue;
  }

  const title = decode(html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? "");
  if (!title) err(url, "missing <title>");
  else {
    if (title.length > 70) warn(url, `title ${title.length} chars (aim for 60 or less)`);
    if (titles.has(title)) err(url, `duplicate title with ${titles.get(title)}`);
    titles.set(title, url);
  }

  const description = meta(html, "name", "description");
  if (!description) err(url, "missing meta description");
  else {
    if (description.length < 110 || description.length > 160) warn(url, `description ${description.length} chars (aim for 110-160)`);
    if (descriptions.has(description)) err(url, `duplicate description with ${descriptions.get(description)}`);
    descriptions.set(description, url);
  }

  const robots = meta(html, "name", "robots") ?? "";
  if (/noindex/i.test(robots)) err(url, "meta robots is noindex (build with ALLOW_INDEXING=true)");

  const canonical = html.match(/<link[^>]+rel="canonical"[^>]*href="([^"]*)"/i)?.[1];
  if (!canonical) err(url, "missing canonical");
  else if (new URL(canonical).pathname !== path) err(url, `canonical points to ${canonical}`);

  if (!meta(html, "property", "og:image")) err(url, "missing og:image");
  if (!meta(html, "name", "twitter:card")) warn(url, "missing twitter:card");

  const h1s = (html.match(/<h1[\s>]/gi) ?? []).length;
  if (h1s !== 1) err(url, `${h1s} <h1> elements (need exactly 1)`);

  const ld = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  if (ld.length === 0) err(url, "no JSON-LD");
  for (const [, json] of ld) {
    try {
      JSON.parse(json);
    } catch {
      err(url, "invalid JSON-LD");
    }
  }

  const noAlt = (html.match(/<img\b(?![^>]*\balt=)[^>]*>/gi) ?? []).length;
  if (noAlt > 0) err(url, `${noAlt} <img> without an alt attribute`);

  const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? html;
  const words = main.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  if (words < 300) warn(url, `thin content: ${words} words (aim for 300+)`);
}

const llms = await text(`${base}/llms.txt`);
if (llms.status !== 200) err("/llms.txt", `status ${llms.status}`);

console.log(`Audited ${paths.length} pages at ${base}\n`);
if (warnings.length) console.log(`Warnings (${warnings.length}):\n  ${warnings.join("\n  ")}\n`);
if (errors.length) {
  console.log(`Errors (${errors.length}):\n  ${errors.join("\n  ")}`);
  process.exit(1);
}
console.log("No errors.");
