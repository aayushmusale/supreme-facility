import type { CollectionConfig } from "payload";
import { resumeRules } from "../content/job-options.ts";

/**
 * Uploaded resumes. Private: only signed-in admins can list or download them, and files are streamed through
 * Payload's access check rather than served from a public bucket URL. Candidates cannot upload here directly;
 * the application form creates these server-side after checking the file.
 */
export const Resumes: CollectionConfig = {
  slug: "resumes",
  admin: { group: "Careers", hidden: false },
  access: {
    read: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  upload: {
    mimeTypes: [...resumeRules.mimeTypes],
  },
  fields: [],
};
