/**
 * Copies the jobs from src/content/careers.ts into the CMS, once, so HR starts with the current openings.
 *
 *   npm run cms:seed              creates them as DRAFTS (HR reviews and publishes in /admin)
 *   npm run cms:seed -- --publish creates them as published
 *
 * Needs DATABASE_URI and PAYLOAD_SECRET in the environment (for example from .env.local). Safe to run twice:
 * a job whose slug already exists is skipped. Experience bands are guessed from the old "Experience" fact, so
 * check them before publishing.
 */
import { getPayload } from "payload";
import config from "../src/payload.config.ts";
import { jobs } from "../src/content/careers.ts";

const publish = process.argv.includes("--publish");

const domainOf = { Technology: "technology", Sales: "sales", Finance: "finance", "Supply chain": "supply-chain" };

function bandOf(job) {
  const text = job.facts?.find((fact) => fact.label === "Experience")?.value ?? "";
  const first = Number((text.match(/\d+/) ?? [])[0]);
  if (/fresher/i.test(text) || first === 0) return "fresher";
  if (first >= 10) return "10+";
  if (first >= 5) return "5-10";
  if (first >= 3) return "3-5";
  return "1-3";
}

const payload = await getPayload({ config });

for (const job of jobs.filter((item) => item.hrVerified)) {
  const existing = await payload.find({ collection: "jobs", where: { slug: { equals: job.id } }, limit: 1, draft: true });
  if (existing.docs.length) {
    console.log(`skip   ${job.id} (already in the CMS)`);
    continue;
  }
  const vacancy = Number(job.facts?.find((fact) => fact.label === "Vacancy")?.value);
  await payload.create({
    collection: "jobs",
    draft: !publish,
    data: {
      title: job.title,
      slug: job.id,
      domain: domainOf[job.team],
      jobType: /intern/i.test(job.title) ? "internship" : "full-time",
      city: /akurdi/i.test(job.location) ? "Akurdi" : job.location.split(" ")[0],
      location: job.location,
      experience: bandOf(job),
      vacancies: Number.isFinite(vacancy) && vacancy > 0 ? vacancy : undefined,
      summary: job.summary,
      details: job.details.map((block) => ({ heading: block.heading, items: block.items.map((text) => ({ text })) })),
      facts: (job.facts ?? []).filter((fact) => fact.label !== "Vacancy").map((fact) => ({ label: fact.label, value: fact.value })),
      postedOn: job.postedOn,
      _status: publish ? "published" : "draft",
    },
  });
  console.log(`added  ${job.id} (${publish ? "published" : "draft"})`);
}

process.exit(0);
