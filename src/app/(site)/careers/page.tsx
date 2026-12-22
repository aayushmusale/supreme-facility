import { ClosingCta } from "@/components/home/closing-cta";
import { JobBoard } from "@/components/careers/job-board";
import { WhyJoin } from "@/components/careers/why-join";
import { PageHero } from "@/components/page/page-hero";
import { careersEmail, careersIntro } from "@/content/careers";
import { getJobs } from "@/lib/careers/jobs";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Careers",
  description: "Build your career with Supreme Facility Management, a facility management company in India since 1983. See current openings and how to apply.",
  path: "/careers/",
});

/** Rebuilt by the CMS whenever a job is published, edited or deleted; the hourly refresh is a safety net. */
export const revalidate = 3600;

export default async function CareersPage() {
  const openings = await getJobs();

  return (
    <main id="main-content">
      <PageHero
        breadcrumbs={[{ label: "Careers", href: "/careers/" }]}
        title="Build your career with Supreme"
        lead="Grow with a company that has been creating better workplaces since 1983."
        image="/career.webp"
        imageAlt="Supreme Facility Management team members at work"
        showActions={false}
      />

      <WhyJoin paragraphs={careersIntro} />

      <JobBoard jobs={openings} email={careersEmail} />

      <ClosingCta
        heading="Life at Supreme"
        text="See how we celebrate diversity, safety and learning across our workforce."
        buttonHref="/diversity-and-inclusion/"
        buttonLabel="Diversity and inclusion"
      />
    </main>
  );
}
