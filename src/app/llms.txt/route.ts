import { getPosts } from "@/lib/blog/posts";
import { company, services } from "@/content/site";
import { siteUrl } from "@/lib/seo";

/**
 * /llms.txt: a plain-text summary of the site for AI answer engines (an emerging convention, see llmstxt.org).
 * Built from the same content as the pages, so it cannot drift from what the site says. Rebuilt hourly and when the CMS publishes content.
 */
export const revalidate = 3600;

export async function GET() {
  const posts = await getPosts().catch(() => []);
  const lines = [
    `# ${company.legalName}`,
    "",
    `> Integrated facility management, supply chain solutions, employee transportation, corporate food solutions and production support services across India. Established in 1983 under the L. V. Shinde Group. Headquartered in Pune, Maharashtra.`,
    "",
    "## Services",
    ...services.map((service) => `- [${service.title}](${siteUrl}${service.href}): ${service.summary}`),
    "",
    "## Company",
    `- [About us](${siteUrl}/about-us/): story, values, leadership and milestones`,
    `- [Sectors we serve](${siteUrl}/sectors/): industries supported`,
    `- [Careers](${siteUrl}/careers/): current openings`,
    `- [Investor relations](${siteUrl}/investor/): reports and disclosures`,
    `- [Contact us](${siteUrl}/contact-us/): phone ${company.phone.display}, email ${company.email}`,
    "",
    "## Articles",
    ...posts.map((post) => `- [${post.title}](${siteUrl}/blogs/${post.slug}/): ${post.excerpt}`),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
