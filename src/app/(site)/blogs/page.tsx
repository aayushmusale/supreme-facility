import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ClosingCta } from "@/components/home/closing-cta";
import { PageHero } from "@/components/page/page-hero";
import { getPosts } from "@/lib/blog/posts";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Blogs",
  description: "Facility management insights, tips and best practices on soft services, hospitality, manufacturing and maintenance from Supreme Facility Management.",
  path: "/blogs/",
});

/** Refreshed by the CMS when a post is published, edited or deleted; the hourly refresh is a safety net. */
export const revalidate = 3600;

export default async function BlogsPage() {
  const blogPosts = await getPosts();
  return (
    <main id="main-content">
      <PageHero
        breadcrumbs={[{ label: "Resources", href: "/blogs/" }, { label: "Blogs", href: "/blogs/" }]}
        title="Insights from Supreme"
        lead="Trends, tips and best practices in facility management, housekeeping, security and more."
        showActions={false}
      />

      <section aria-labelledby="posts-title" className="bg-stone py-16 md:py-24">
        <div className="container-page">
          <h2 id="posts-title" className="sr-only">
            Latest posts
          </h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {blogPosts.map((post) => (
              <li key={post.slug}>
                <Link href={`/blogs/${post.slug}/`} className="group block h-full rounded-2xl border border-line bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
                  <p className="text-sm text-muted">{post.dateLabel}</p>
                  <h3 className="mt-1 font-display text-lg leading-snug font-semibold group-hover:text-brand-700">
                    {post.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{post.excerpt}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
                    Read article <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-12 text-muted">
            <Link href="/contact-us/#enquiry" className="font-medium text-brand-700 underline underline-offset-4">
              Contact us
            </Link>{" "}
            if you&apos;re looking for a specific article.
          </p>
        </div>
      </section>

      <ClosingCta />
    </main>
  );
}
