import "server-only";
import config from "@payload-config";
import type { SerializedEditorState } from "lexical";
import { getPayload } from "payload";
import { blogPosts as staticPosts } from "@/content/blogs";
import type { Post as CmsPost } from "@/payload-types";

/** An article as the website uses it, whether it came from the CMS or the built-in articles. */
export type Post = {
  slug: string;
  title: string;
  seoTitle?: string;
  excerpt: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  dateLabel: string;
  body: { kind: "rich"; data: SerializedEditorState } | { kind: "sections"; sections: { heading?: string; paragraphs: string[] }[] };
};

const dateLabel = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function fromCms(post: CmsPost): Post {
  const date = post.publishedOn.slice(0, 10);
  return {
    slug: post.slug ?? post.id.toString(),
    title: post.title,
    seoTitle: post.seoTitle ?? undefined,
    excerpt: post.excerpt,
    date,
    dateLabel: dateLabel(date),
    body: { kind: "rich", data: post.body as unknown as SerializedEditorState },
  };
}

const builtIn = (): Post[] =>
  staticPosts.map((post) => ({
    slug: post.slug,
    title: post.title,
    seoTitle: post.seoTitle,
    excerpt: post.excerpt,
    date: post.date,
    dateLabel: post.dateLabel,
    body: { kind: "sections", sections: post.sections },
  }));

/** Published articles, newest first. With no database configured, the built-in articles are used. */
export async function getPosts(): Promise<Post[]> {
  if (!process.env.DATABASE_URI) return builtIn();

  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "posts",
    where: { _status: { equals: "published" } },
    sort: "-publishedOn",
    limit: 500,
    depth: 0,
    pagination: false,
  });
  return result.docs.map(fromCms);
}

export async function getPost(slug: string): Promise<Post | null> {
  const all = await getPosts();
  return all.find((post) => post.slug === slug) ?? null;
}
