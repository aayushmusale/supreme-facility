import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/page/json-ld";
import { PageHero } from "@/components/page/page-hero";
import { blogPosts } from "@/content/blogs";
import { pageMetadata } from "@/lib/seo";
import { blogPostingSchema } from "@/lib/structured-data";

type BlogRouteProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return blogPosts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: BlogRouteProps) {
  const { slug } = await params;
  const post = blogPosts.find((item) => item.slug === slug);
  if (!post) return {};

  return pageMetadata({
    title: post.seoTitle ?? post.title,
    description: post.excerpt,
    path: `/blogs/${post.slug}/`,
  });
}

export default async function BlogArticlePage({ params }: BlogRouteProps) {
  const { slug } = await params;
  const post = blogPosts.find((item) => item.slug === slug);
  if (!post) notFound();

  return (
    <main id="main-content">
      <PageHero
        breadcrumbs={[
          { label: "Resources", href: "/blogs/" },
          { label: "Blogs", href: "/blogs/" },
          { label: post.title, href: `/blogs/${post.slug}/` },
        ]}
        title={post.title}
        lead={post.excerpt}
        showActions={false}
      />

      <article className="bg-stone py-14 md:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-3xl rounded-2xl bg-white px-6 py-8 shadow-sm sm:px-10 sm:py-12">
            <p className="mb-8 text-sm text-muted">
              <time dateTime={post.date}>{post.dateLabel}</time>
            </p>
            <div className="space-y-8 text-base leading-8 text-ink">
              {post.sections.map((section, index) => (
                <section key={`${post.slug}-${index}`}>
                  {section.heading && <h2 className="mb-3 font-display text-2xl font-semibold leading-tight">{section.heading}</h2>}
                  <div className="space-y-4">
                    {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  </div>
                </section>
              ))}
            </div>
            <div className="mt-10 border-t border-line pt-6">
              <Link href="/blogs/" className="font-medium text-brand-700 underline underline-offset-4 hover:text-brand-800">
                Back to all articles
              </Link>
            </div>
          </div>
        </div>
      </article>
      <JsonLd data={blogPostingSchema(post)} />
    </main>
  );
}
