import type { CollectionConfig } from "payload";

/**
 * Job applications. Created only by the website's apply form (server side), never by visitors directly.
 * Contains personal data: only signed-in admins can read it. Delete applications once the hiring decision is
 * made and your retention period has passed.
 */
export const Applications: CollectionConfig = {
  slug: "applications",
  labels: { singular: "Application", plural: "Applications" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "jobTitle", "email", "phone", "status", "createdAt"],
    group: "Careers",
    description: "Everyone who applied through the website. Contains personal data.",
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    create: () => false,
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "new",
      index: true,
      options: [
        { label: "New", value: "new" },
        { label: "Under review", value: "reviewing" },
        { label: "Shortlisted", value: "shortlisted" },
        { label: "Rejected", value: "rejected" },
        { label: "Hired", value: "hired" },
      ],
      admin: { position: "sidebar" },
    },
    { name: "notes", type: "textarea", admin: { position: "sidebar", description: "Internal notes. Never shown to the candidate." } },
    { name: "job", type: "relationship", relationTo: "jobs", index: true, admin: { readOnly: true } },
    { name: "jobTitle", type: "text", admin: { readOnly: true, description: "The title when they applied, kept even if the job is later edited or deleted." } },
    { name: "name", type: "text", required: true, admin: { readOnly: true } },
    { name: "email", type: "email", required: true, admin: { readOnly: true } },
    { name: "phone", type: "text", required: true, admin: { readOnly: true } },
    { name: "currentLocation", type: "text", admin: { readOnly: true } },
    { name: "totalExperience", type: "text", admin: { readOnly: true } },
    { name: "noticePeriod", type: "text", admin: { readOnly: true } },
    { name: "message", type: "textarea", admin: { readOnly: true } },
    { name: "resume", type: "upload", relationTo: "resumes", required: true },
    { name: "consent", type: "checkbox", defaultValue: false, admin: { readOnly: true, description: "They agreed to us using their details for this application." } },
  ],
};
