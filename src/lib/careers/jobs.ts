import "server-only";
import config from "@payload-config";
import { getPayload } from "payload";
import { jobs as staticJobs } from "@/content/careers";
import type { ExperienceBand, JobDomain, JobType } from "@/content/job-options";
import type { Job } from "@/payload-types";

/** A job as the website uses it, whether it came from the CMS or the built-in sample content. */
export type JobPost = {
  slug: string;
  title: string;
  domain: JobDomain;
  jobType: JobType;
  experience?: ExperienceBand;
  city: string;
  location: string;
  summary: string;
  details: { heading: string; items: string[] }[];
  facts: { label: string; value: string }[];
  vacancies?: number;
  postedOn?: string;
  closesOn?: string;
};

export const cmsConfigured = Boolean(process.env.DATABASE_URI);

function fromCms(job: Job): JobPost {
  return {
    slug: job.slug ?? job.id.toString(),
    title: job.title,
    domain: job.domain,
    jobType: job.jobType,
    experience: job.experience,
    city: job.city,
    location: job.location,
    summary: job.summary,
    details: (job.details ?? []).map((block) => ({ heading: block.heading, items: block.items.map((item) => item.text) })),
    facts: (job.facts ?? []).map((fact) => ({ label: fact.label, value: fact.value })),
    vacancies: job.vacancies ?? undefined,
    postedOn: job.postedOn ?? undefined,
    closesOn: job.closesOn ?? undefined,
  };
}

const TEAM_TO_DOMAIN = { Technology: "technology", Sales: "sales", Finance: "finance", "Supply chain": "supply-chain" } as const;

/** Sample jobs for local development before a database is connected. Never used in production. */
function sampleJobs(): JobPost[] {
  return staticJobs
    .filter((job) => job.hrVerified)
    .map((job) => ({
      slug: job.id,
      title: job.title,
      domain: TEAM_TO_DOMAIN[job.team],
      jobType: /intern/i.test(job.title) ? "internship" : "full-time",
      city: /akurdi/i.test(job.location) ? "Akurdi" : job.location.split(" ")[0],
      location: job.location,
      summary: job.summary,
      details: job.details.map((block) => ({ heading: block.heading, items: [...block.items] })),
      facts: (job.facts ?? []).map((fact) => ({ label: fact.label, value: fact.value })),
      postedOn: job.postedOn,
    }));
}

/** Published, still-open jobs, newest first. */
export async function getJobs(): Promise<JobPost[]> {
  if (!cmsConfigured) {
    if (process.env.NODE_ENV !== "production") return sampleJobs();
    console.error("DATABASE_URI is not set: the careers page has no jobs to show.");
    return [];
  }

  const payload = await getPayload({ config });
  const today = new Date().toISOString();
  const result = await payload.find({
    collection: "jobs",
    where: {
      and: [
        { _status: { equals: "published" } },
        { or: [{ closesOn: { exists: false } }, { closesOn: { greater_than_equal: today } }] },
      ],
    },
    sort: "-postedOn",
    limit: 200,
    depth: 0,
    pagination: false,
  });
  return result.docs.map(fromCms);
}

export async function getJob(slug: string): Promise<JobPost | null> {
  const all = await getJobs();
  return all.find((job) => job.slug === slug) ?? null;
}
