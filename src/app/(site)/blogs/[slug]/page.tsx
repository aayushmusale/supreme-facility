import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/page/json-ld";
import { PageHero } from "@/components/page/page-hero";
import { RichText } from "@payloadcms/richtext-lexical/react";
import { getPost, getPosts } from "@/lib/blog/posts";
import { pageMetadata } from "@/lib/seo";
import { blogPostingSchema } from "@/lib/structured-data";

type BlogRouteProps = { params: Promise<{ slug: string }> };

/** Posts published in the CMS get a page on first visit; the CMS also refreshes them when edited. */
export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: BlogRouteProps) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};

  return pageMetadata({
    title: post.seoTitle ?? post.title,
    description: post.excerpt,
    path: `/blogs/${post.slug}/`,
  });
}

export default async function BlogArticlePage({ params }: BlogRouteProps) {
  const { slug } = await params;
  const post = await getPost(slug);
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
              {post.body.kind === "rich" ? (
                <RichText
                  data={post.body.data}
                  className="space-y-4 [&_a]:text-brand-700 [&_a]:underline [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:leading-tight [&_h3]:mt-6 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-semibold [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc"
                />
              ) : (
                post.body.sections.map((section, index) => (
                  <section key={`${post.slug}-${index}`}>
                    {section.heading && <h2 className="mb-3 font-display text-2xl font-semibold leading-tight">{section.heading}</h2>}
                    <div className="space-y-4">
                      {section.paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                  </section>
                ))
              )}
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
