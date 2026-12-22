"use server";

import config from "@payload-config";
import { headers } from "next/headers";
import { getPayload } from "payload";
import { careersEmail } from "@/content/careers";
import { resumeRules } from "@/content/job-options";
import { applicationSchema, type ApplicationField, type ApplicationState } from "@/lib/application-schema";
import { getJob } from "@/lib/careers/jobs";
import { rateLimit } from "@/lib/rate-limit";
import { siteUrl } from "@/lib/seo";

const TEXT_FIELDS = ["name", "email", "phone", "currentLocation", "totalExperience", "noticePeriod", "message", "consent"] as const;
const MIN_FILL_MS = 4000;

/** True when the first bytes match what the extension claims, so a renamed .exe is refused. */
function looksLikeResume(bytes: Uint8Array, extension: string) {
  const head = (n: number) => Array.from(bytes.slice(0, n));
  if (extension === ".pdf") return head(4).join() === [0x25, 0x50, 0x44, 0x46].join(); // %PDF
  if (extension === ".docx") return head(2).join() === [0x50, 0x4b].join(); // PK (zip)
  if (extension === ".doc") return head(4).join() === [0xd0, 0xcf, 0x11, 0xe0].join(); // OLE2
  return false;
}

export async function submitApplication(slug: string, _prev: ApplicationState, formData: FormData): Promise<ApplicationState> {
  const values = Object.fromEntries(TEXT_FIELDS.map((field) => [field, String(formData.get(field) ?? "").slice(0, 2500)])) as Record<
    (typeof TEXT_FIELDS)[number],
    string
  >;
  const fail = (message: string, errors?: ApplicationState["errors"]): ApplicationState => ({ status: "error", message, errors, values });

  // Bot checks: the hidden field must be empty and the form cannot be filled in under a few seconds.
  const startedAt = Number(formData.get("startedAt") ?? 0);
  if (String(formData.get("website") ?? "") || !startedAt || Date.now() - startedAt < MIN_FILL_MS) {
    return { status: "success" }; // Pretend success so bots learn nothing; nothing is stored.
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`application:${ip}`, 5, 30 * 60 * 1000).allowed) {
    return fail(`Too many applications were sent from your network. Please wait a while, or email ${careersEmail}.`);
  }

  const job = await getJob(slug);
  if (!job) return fail("This role is no longer open. Please check the careers page for current openings.");

  const parsed = applicationSchema.safeParse(values);
  const errors: ApplicationState["errors"] = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as ApplicationField;
      if (field && !errors[field]) errors[field] = issue.message;
    }
  }

  const file = formData.get("resume");
  let resumeBytes: Uint8Array | undefined;
  let extension = "";
  if (!(file instanceof File) || file.size === 0) {
    errors.resume = "Attach your resume (PDF, DOC or DOCX).";
  } else {
    extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!(resumeRules.extensions as readonly string[]).includes(extension)) {
      errors.resume = "The resume must be a PDF, DOC or DOCX file.";
    } else if (file.size > resumeRules.maxBytes) {
      errors.resume = `The resume is too large. The limit is ${resumeRules.maxBytes / 1024 / 1024} MB.`;
    } else {
      resumeBytes = new Uint8Array(await file.arrayBuffer());
      if (!looksLikeResume(resumeBytes, extension)) errors.resume = "That file does not look like a real PDF, DOC or DOCX document.";
    }
  }

  if (!parsed.success || errors.resume) {
    return fail("Some details need fixing. Check the highlighted fields. Attach your resume again before sending.", errors);
  }

  try {
    const payload = await getPayload({ config });
    const upload = file as File;
    const safeName = `${job.slug}-${parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")}${extension}`;

    const resume = await payload.create({
      collection: "resumes",
      data: {},
      file: { data: Buffer.from(resumeBytes!), mimetype: upload.type || "application/octet-stream", name: safeName, size: resumeBytes!.byteLength },
    });

    const jobDoc = await payload.find({ collection: "jobs", where: { slug: { equals: job.slug } }, limit: 1, depth: 0 });

    const application = await payload.create({
      collection: "applications",
      data: {
        job: jobDoc.docs[0]?.id,
        jobTitle: job.title,
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        currentLocation: parsed.data.currentLocation || undefined,
        totalExperience: parsed.data.totalExperience || undefined,
        noticePeriod: parsed.data.noticePeriod || undefined,
        message: parsed.data.message || undefined,
        resume: resume.id,
        consent: true,
        status: "new",
      },
    });

    // The application is already saved. A mail problem must never lose it, so it is logged, not thrown.
    try {
      await payload.sendEmail({
        to: process.env.CAREERS_NOTIFY_EMAIL || careersEmail,
        subject: `New application: ${job.title} (${parsed.data.name})`,
        text: [
          `${parsed.data.name} applied for ${job.title} (${job.location}).`,
          "",
          `Email: ${parsed.data.email}`,
          `Phone: ${parsed.data.phone}`,
          parsed.data.totalExperience ? `Experience: ${parsed.data.totalExperience}` : "",
          parsed.data.noticePeriod ? `Notice period: ${parsed.data.noticePeriod}` : "",
          "",
          `Open the application and resume in the dashboard: ${siteUrl}/admin/collections/applications/${application.id}`,
        ]
          .filter((line, index, all) => line !== "" || all[index - 1] !== "")
          .join("\n"),
      });
    } catch (error) {
      console.error("Application saved but the notification email failed:", error instanceof Error ? error.message : error);
    }
  } catch (error) {
    console.error("Application could not be saved:", error instanceof Error ? error.message : error);
    return fail(`Your application could not be sent. Please try again, or email your resume to ${careersEmail}. Attach your resume again before sending.`);
  }

  return { status: "success" };
}
