import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApplyForm } from "@/components/careers/apply-form";
import { JsonLd } from "@/components/page/json-ld";
import { PageHero } from "@/components/page/page-hero";
import { careersEmail } from "@/content/careers";
import { experienceBands, jobDomains, jobTypes, labelFor } from "@/content/job-options";
import { getJob, getJobs } from "@/lib/careers/jobs";
import { pageMetadata } from "@/lib/seo";
import { jobPostingSchema } from "@/lib/structured-data";

/** New jobs published in the CMS get a page on first visit; the CMS also refreshes them when edited. */
export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getJobs()).map((job) => ({ slug: job.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJob(slug);
  if (!job) return {};
  return pageMetadata({ title: `${job.title}, ${job.city}`, description: job.summary, path: `/careers/${job.slug}/` });
}

export default async function JobPage({ params }: Props) {
  const { slug } = await params;
  const job = await getJob(slug);
  if (!job) notFound();

  const overview = [
    { label: "Location", value: job.location },
    { label: "Job type", value: labelFor(jobTypes, job.jobType) },
    { label: "Domain", value: labelFor(jobDomains, job.domain) },
    ...(job.experience && !job.facts.some((fact) => fact.label === "Experience") ? [{ label: "Experience", value: labelFor(experienceBands, job.experience) }] : []),
    ...(job.vacancies ? [{ label: "Openings", value: String(job.vacancies) }] : []),
    ...job.facts,
  ];

  return (
    <main id="main-content">
      <PageHero
        breadcrumbs={[
          { label: "Careers", href: "/careers/" },
          { label: job.title, href: `/careers/${job.slug}/` },
        ]}
        title={job.title}
        lead={job.summary}
        showActions={false}
      />

      <section className="content-py">
        <div className="container-page grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
          <div className="min-w-0">
            <dl className="grid gap-x-6 gap-y-4 rounded-2xl bg-black/[0.04] p-5 sm:grid-cols-2">
              {overview.map((item) => (
                <div key={item.label}>
                  <dt className="text-sm text-muted">{item.label}</dt>
                  <dd className="mt-0.5 font-medium text-pretty">{item.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 space-y-8">
              {job.details.map((block) => (
                <div key={block.heading}>
                  <h2 className="font-display text-xl font-semibold">{block.heading}</h2>
                  <ul className="mt-3 space-y-2.5 leading-relaxed text-ink/80">
                    {block.items.map((item) => (
                      <li key={item} className="relative pl-5 before:absolute before:top-[0.65em] before:left-0 before:size-1.5 before:rounded-full before:bg-brand-500">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <aside id="apply" aria-labelledby="apply-title" className="scroll-mt-28 lg:sticky lg:top-28 lg:self-start">
            <h2 id="apply-title" className="font-display text-2xl font-semibold">
              Apply for this role
            </h2>
            <p className="mt-2 mb-6 text-muted">Fields marked * are required.</p>
            <ApplyForm slug={job.slug} jobTitle={job.title} />
            <p className="mt-4 text-sm text-muted">
              Trouble applying? Email your resume to{" "}
              <a href={`mailto:${careersEmail}?subject=${encodeURIComponent(`Application: ${job.title}`)}`} className="font-medium text-brand-700 underline underline-offset-4">
                {careersEmail}
              </a>
              .
            </p>
          </aside>
        </div>
      </section>

      <JsonLd data={jobPostingSchema(job)} />
    </main>
  );
}
