import type { JobPost } from "@/lib/careers/jobs";
import type { Post } from "@/lib/blog/posts";
import { company } from "@/content/site";
import type { Faq } from "@/content/services";
import { siteUrl } from "./seo";

/**
 * Structured data (schema.org JSON-LD) for search engines and answer engines (Google AI Overviews, Bing Copilot,
 * ChatGPT search, Perplexity). It states the same facts the page already shows, in a form a machine can read
 * without guessing: who the company is, what each page offers, and the question-and-answer pairs on it.
 * Never put a fact here that the visible page does not show.
 */

/** Stable ids so every page can point at "the organisation" instead of repeating it. */
export const organizationId = `${siteUrl}/#organization`;
export const websiteId = `${siteUrl}/#website`;

const context = "https://schema.org";

/** The company itself. Rendered once, site-wide, from the root layout. */
export function organizationSchema() {
  return {
    "@context": context,
    "@type": "Organization",
    "@id": organizationId,
    name: company.legalName,
    alternateName: company.shortName,
    url: siteUrl,
    logo: { "@type": "ImageObject", url: `${siteUrl}${company.logo}` },
    foundingDate: "1983",
    slogan: company.tagline,
    description:
      "Supreme Facility Management provides integrated facility management, supply chain solutions, employee transportation, corporate food solutions and production support services across India.",
    parentOrganization: { "@type": "Organization", name: "L. V. Shinde Group" },
    email: company.email,
    telephone: company.phone.href.replace("tel:", ""),
    address: {
      "@type": "PostalAddress",
      streetAddress: "Kohinoor World Tower T-3, 10th Floor, Office Nos. 1002 to 1005, Old Pune Mumbai Highway, Chinchwad East",
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      postalCode: "411019",
      addressCountry: "IN",
    },
    areaServed: { "@type": "Country", name: "India" },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer service",
        telephone: company.phone.href.replace("tel:", ""),
        email: company.email,
        areaServed: "IN",
      },
    ],
    sameAs: company.socials.map((social) => social.href),
  };
}

/** The website as a whole, published by the organisation. */
export function websiteSchema() {
  return {
    "@context": context,
    "@type": "WebSite",
    "@id": websiteId,
    url: siteUrl,
    name: company.shortName,
    inLanguage: "en-IN",
    publisher: { "@id": organizationId },
  };
}

/** One service page. `provider` points at the organisation by id. */
export function serviceSchema({ name, description, path }: { name: string; description: string; path: string }) {
  return {
    "@context": context,
    "@type": "Service",
    "@id": `${siteUrl}${path}#service`,
    name,
    serviceType: name,
    description,
    url: `${siteUrl}${path}`,
    areaServed: { "@type": "Country", name: "India" },
    provider: { "@id": organizationId },
  };
}

/** The questions and answers shown on a page, so answer engines can quote them accurately. */
export function faqSchema(faqs: Faq[]) {
  return {
    "@context": context,
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

/** One blog article. The author is the company, as the articles are published under its name. */
export function blogPostingSchema(post: Pick<Post, "slug" | "title" | "excerpt" | "date">) {
  const url = `${siteUrl}/blogs/${post.slug}/`;
  return {
    "@context": context,
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.date,
    inLanguage: "en-IN",
    url,
    mainEntityOfPage: url,
    image: `${siteUrl}/opengraph-image/`,
    author: { "@id": organizationId },
    publisher: { "@id": organizationId },
  };
}

/** The contact page, which answer engines use to find the company's phone, email and address. */
export function contactPageSchema() {
  return {
    "@context": context,
    "@type": "ContactPage",
    "@id": `${siteUrl}/contact-us/#page`,
    url: `${siteUrl}/contact-us/`,
    name: `Contact ${company.shortName}`,
    isPartOf: { "@id": websiteId },
    about: { "@id": organizationId },
  };
}

/** Google for Jobs listing. States only what the job post itself says. */
export function jobPostingSchema(job: JobPost) {
  const employmentType = { "full-time": "FULL_TIME", "part-time": "PART_TIME", contract: "CONTRACTOR", internship: "INTERN" }[job.jobType];
  const description = [job.summary, ...job.details.map((block) => `${block.heading}: ${block.items.join("; ")}`)].join("\n");
  return {
    "@context": context,
    "@type": "JobPosting",
    title: job.title,
    description,
    ...(job.postedOn ? { datePosted: job.postedOn.slice(0, 10) } : {}),
    ...(job.closesOn ? { validThrough: job.closesOn } : {}),
    employmentType,
    directApply: true,
    url: `${siteUrl}/careers/${job.slug}/`,
    hiringOrganization: { "@id": organizationId, "@type": "Organization", name: company.legalName },
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressLocality: job.city, addressCountry: "IN" },
    },
  };
}
