import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/blog/posts";
import { allServicePages } from "@/content/pages";
import { getJobs } from "@/lib/careers/jobs";
import { siteUrl } from "@/lib/seo";

/**
 * Lists only pages that exist in this build. Add new routes here as phases ship.
 * Only blog posts carry a lastModified, because their publish date is real data.
 * Other pages leave it out rather than claim a date that changes on every build.
 */
/** Rebuilt hourly, and straight away when the CMS publishes or removes a job or article. */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = [
    "/",
    "/about-us/",
    "/services/",
    "/sectors/",
    "/contact-us/",
    "/careers/",
    "/investor/",
    "/blogs/",
    "/employee-engagement/",
    ...allServicePages.map((page) => `/${page.slug}/`),
  ].map((path) => ({ url: `${siteUrl}${path}` }));

  const posts = await getPosts()
    .then((list) => list.map((post) => ({ url: `${siteUrl}/blogs/${post.slug}/`, lastModified: post.date })))
    .catch(() => []);

  // A database outage must not break the whole sitemap, so job pages are left out if they cannot be read.
  const jobs = await getJobs()
    .then((list) => list.map((job) => ({ url: `${siteUrl}/careers/${job.slug}/`, lastModified: job.postedOn })))
    .catch(() => []);

  return [...pages, ...posts, ...jobs];
}
