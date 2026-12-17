import type { MetadataRoute } from "next";
import { blogPosts } from "@/content/blogs";
import { allServicePages } from "@/content/pages";
import { siteUrl } from "@/lib/seo";

/**
 * Lists only pages that exist in this build. Add new routes here as phases ship.
 * Only blog posts carry a lastModified, because their publish date is real data.
 * Other pages leave it out rather than claim a date that changes on every build.
 */
export default function sitemap(): MetadataRoute.Sitemap {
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

  const posts = blogPosts.map((post) => ({
    url: `${siteUrl}/blogs/${post.slug}/`,
    lastModified: post.date,
  }));

  return [...pages, ...posts];
}
