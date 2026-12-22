import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, CollectionConfig } from "payload";
import { experienceBands, jobDomains, jobTypes } from "../content/job-options.ts";
import { refreshPaths } from "../lib/revalidate.ts";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

const refreshAfterChange: CollectionAfterChangeHook = async ({ doc }) => {
  await refreshPaths(["/careers/", `/careers/${doc.slug}/`, "/sitemap.xml", "/sitemap.xml/", "/llms.txt", "/llms.txt/"]);
  return doc;
};

const refreshAfterDelete: CollectionAfterDeleteHook = async ({ doc }) => {
  await refreshPaths(["/careers/", `/careers/${doc.slug}/`, "/sitemap.xml", "/sitemap.xml/", "/llms.txt", "/llms.txt/"]);
  return doc;
};

/**
 * Job posts. Only published jobs appear on the website. Save as Draft to prepare a post, Publish to put it live,
 * Unpublish to take it down, Delete to remove it for good.
 */
export const Jobs: CollectionConfig = {
  slug: "jobs",
  labels: { singular: "Job", plural: "Jobs" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "city", "domain", "jobType", "_status", "updatedAt"],
    group: "Careers",
  },
  versions: { drafts: { autosave: false }, maxPerDoc: 10 },
  access: {
    // The public site only ever sees published posts. Admins see everything, including drafts.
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
    afterChange: [refreshAfterChange],
    afterDelete: [refreshAfterDelete],
  },
  fields: [
    { name: "title", type: "text", required: true, maxLength: 120 },
    {
      name: "slug",
      type: "text",
      unique: true,
      index: true,
      admin: { position: "sidebar", description: "The page address. Filled in from the title; change it only before publishing." },
    },
    {
      type: "row",
      fields: [
        { name: "domain", type: "select", required: true, options: [...jobDomains], admin: { width: "50%" } },
        { name: "jobType", type: "select", required: true, defaultValue: "full-time", options: [...jobTypes], admin: { width: "50%" } },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "city",
          type: "text",
          required: true,
          admin: { width: "50%", description: "Used by the location filter, for example Pune. Keep the spelling the same on every job." },
        },
        {
          name: "location",
          type: "text",
          required: true,
          admin: { width: "50%", description: "Shown on the job, for example Pune (Akurdi)." },
        },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "experience", type: "select", required: true, options: [...experienceBands], admin: { width: "50%" } },
        { name: "vacancies", type: "number", min: 1, admin: { width: "50%", description: "Optional." } },
      ],
    },
    {
      name: "summary",
      type: "textarea",
      required: true,
      maxLength: 400,
      admin: { description: "One or two sentences. Shown on the job list and in search results." },
    },
    {
      name: "details",
      type: "array",
      labels: { singular: "Section", plural: "Sections" },
      admin: { description: "For example Responsibilities, Requirements, Benefits." },
      fields: [
        { name: "heading", type: "text", required: true },
        {
          name: "items",
          type: "array",
          labels: { singular: "Point", plural: "Points" },
          required: true,
          minRows: 1,
          fields: [{ name: "text", type: "text", required: true }],
        },
      ],
    },
    {
      name: "facts",
      type: "array",
      labels: { singular: "Fact", plural: "Facts" },
      admin: { description: "Short label and value pairs, for example Qualification: B.E / B.Tech." },
      fields: [
        { name: "label", type: "text", required: true },
        { name: "value", type: "text", required: true },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "postedOn", type: "date", admin: { width: "50%", date: { pickerAppearance: "dayOnly" } } },
        {
          name: "closesOn",
          type: "date",
          admin: {
            width: "50%",
            date: { pickerAppearance: "dayOnly" },
            description: "Optional. After this day the job leaves the website by itself.",
          },
        },
      ],
    },
  ],
};
