import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { nodemailerAdapter } from "@payloadcms/email-nodemailer";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import { buildConfig } from "payload";
import { Applications } from "./collections/Applications.ts";
import { Jobs } from "./collections/Jobs.ts";
import { Posts } from "./collections/Posts.ts";
import { Resumes } from "./collections/Resumes.ts";
import { Users } from "./collections/Users.ts";
import { resumeRules } from "./content/job-options.ts";

const dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * CMS configuration. Runs inside this Next.js app: the admin is at /admin and the API at /api.
 * Needs DATABASE_URI (Neon Postgres) and PAYLOAD_SECRET. See README "CMS" and .env.example.
 */
const s3Bucket = process.env.S3_BUCKET;
const smtpHost = process.env.SMTP_HOST;

export default buildConfig({
  admin: {
    user: Users.slug,
    // No Gravatar lookups: the site CSP blocks third-party images, and it would send admin emails to a third party.
    avatar: "default",
    meta: { titleSuffix: " | Supreme CMS", robots: "noindex, nofollow" },
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [Jobs, Applications, Resumes, Posts, Users],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  // The website does not use GraphQL, so it is switched off rather than left as extra attack surface.
  graphQL: { disable: true },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URI || "" },
    // Schema changes always go through migrations (npm run cms:migrate), so the database a developer tests against
    // is built exactly like production. Set PAYLOAD_DB_PUSH=true only on a throwaway local database.
    push: process.env.PAYLOAD_DB_PUSH === "true",
  }),
  upload: { limits: { fileSize: resumeRules.maxBytes } },
  plugins: [
    ...(s3Bucket
      ? [
          s3Storage({
            collections: { resumes: true },
            bucket: s3Bucket,
            config: {
              region: process.env.S3_REGION || "us-east-1",
              // Company-hosted S3-compatible storage (for example MinIO) needs its own endpoint and path-style URLs.
              endpoint: process.env.S3_ENDPOINT || undefined,
              forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
              credentials: {
                accessKeyId: process.env.S3_ACCESS_KEY_ID || "",
                secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
              },
            },
          }),
        ]
      : []),
  ],
  // Without SMTP settings Payload only logs emails to the console. Set SMTP_* to send real mail.
  email: smtpHost
    ? nodemailerAdapter({
        defaultFromAddress: process.env.SMTP_FROM || "careers@supremefacility.com",
        defaultFromName: "Supreme Facility Management",
        transportOptions: {
          host: smtpHost,
          port: Number(process.env.SMTP_PORT || 587),
          secure: process.env.SMTP_SECURE === "true",
          auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD || "" } : undefined,
        },
      })
    : undefined,
});
