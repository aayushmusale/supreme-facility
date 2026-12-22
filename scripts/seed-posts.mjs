/**
 * Copies the articles from src/content/blogs.ts into the CMS, once, so the blog starts with its current articles.
 *
 *   npm run cms:seed:posts              creates them as DRAFTS (review and publish in /admin)
 *   npm run cms:seed:posts -- --publish creates them as published
 *
 * Needs DATABASE_URI and PAYLOAD_SECRET in the environment. Safe to run twice: a slug already in the CMS is skipped.
 */
import { getPayload } from "payload";
import config from "../src/payload.config.ts";
import { blogPosts } from "../src/content/blogs.ts";

const publish = process.argv.includes("--publish");

const text = (value) => ({ type: "text", text: value, format: 0, detail: 0, mode: "normal", style: "", version: 1 });
const block = (type, children, extra = {}) => ({ type, children, direction: "ltr", format: "", indent: 0, version: 1, ...extra });

/** Builds the rich-text document the editor stores: an H2 per section heading, then its paragraphs. */
function toRichText(sections) {
  const children = sections.flatMap((section) => [
    ...(section.heading ? [block("heading", [text(section.heading)], { tag: "h2" })] : []),
    ...section.paragraphs.map((paragraph) => block("paragraph", [text(paragraph)], { textFormat: 0, textStyle: "" })),
  ]);
  return { root: block("root", children) };
}

const payload = await getPayload({ config });

for (const post of blogPosts) {
  const existing = await payload.find({ collection: "posts", where: { slug: { equals: post.slug } }, limit: 1, draft: true });
  if (existing.docs.length) {
    console.log(`skip   ${post.slug} (already in the CMS)`);
    continue;
  }
  await payload.create({
    collection: "posts",
    draft: !publish,
    data: {
      title: post.title,
      seoTitle: post.seoTitle,
      slug: post.slug,
      publishedOn: post.date,
      excerpt: post.excerpt.length >= 60 ? post.excerpt : `${post.excerpt} Read the full article from Supreme Facility Management.`,
      body: toRichText(post.sections),
      _status: publish ? "published" : "draft",
    },
  });
  console.log(`added  ${post.slug} (${publish ? "published" : "draft"})`);
}

process.exit(0);
