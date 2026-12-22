import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, CollectionConfig } from "payload";
import { refreshPaths } from "../lib/revalidate.ts";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);

const refresh = async (slug?: string | null) => {
  await refreshPaths(["/blogs/", ...(slug ? [`/blogs/${slug}/`] : []), "/sitemap.xml", "/sitemap.xml/", "/llms.txt", "/llms.txt/"]);
};

const afterChange: CollectionAfterChangeHook = async ({ doc }) => {
  await refresh(doc.slug);
  return doc;
};
const afterDelete: CollectionAfterDeleteHook = async ({ doc }) => {
  await refresh(doc.slug);
  return doc;
};

/**
 * Blog articles. Only published posts appear on the website. Save as Draft to keep working, Publish to go live,
 * Unpublish to take one down, Delete to remove it for good.
 */
export const Posts: CollectionConfig = {
  slug: "posts",
  labels: { singular: "Blog post", plural: "Blog posts" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "publishedOn", "_status", "updatedAt"],
    group: "Blog",
  },
  versions: { drafts: { autosave: false }, maxPerDoc: 10 },
  access: {
    read: ({ req }) => (req.user ? true : { _status: { equals: "published" } }),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data && !data.slug && typeof data.title === "string") data.slug = slugify(data.title);
        if (data && typeof data.slug === "string") data.slug = slugify(data.slug);
        return data;
      },
    ],
    afterChange: [afterChange],
    afterDelete: [afterDelete],
  },
  fields: [
    { name: "title", type: "text", required: true, maxLength: 140 },
    {
      name: "seoTitle",
      type: "text",
      maxLength: 60,
      admin: { description: "Optional shorter title for Google and the browser tab (about 50 characters). Leave empty to use the title." },
    },
    {
      name: "slug",
      type: "text",
      unique: true,
      index: true,
      admin: { position: "sidebar", description: "The page address. Filled in from the title; change it only before publishing." },
    },
    { name: "publishedOn", type: "date", required: true, admin: { position: "sidebar", date: { pickerAppearance: "dayOnly" } } },
    {
      name: "excerpt",
      type: "textarea",
      required: true,
      minLength: 60,
      maxLength: 200,
      admin: { description: "One or two sentences (110 to 160 characters is best). Shown on the blog list and in Google results." },
    },
    { name: "body", type: "richText", required: true },
  ],
};
