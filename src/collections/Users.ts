import type { CollectionConfig } from "payload";

/** CMS administrators (HR and content editors). Sign-in only: nobody can register from the website. */
export const Users: CollectionConfig = {
  slug: "users",
  admin: { useAsTitle: "email", group: "Admin" },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60,
  },
  fields: [{ name: "name", type: "text" }],
};
