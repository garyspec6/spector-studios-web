import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BLOG_POSTS, getPostBySlug, isBlogHeading } from "@/lib/portfolio";

type Params = { slug: string };

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "Blog | Spector Studios" };
  return {
    title: `${post.title} | Spector Studios`,
    description: post.paragraphs[0],
  };
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <article className="max-w-3xl mx-auto">
        <p className="text-sm text-slate-500 mb-4">
          <Link href="/blog" className="text-gold-800 font-medium hover:underline">
            Blog
          </Link>
        </p>
        <h1 className="gold-3d-solid text-3xl font-bold mb-2">{post.title}</h1>
        <p className="text-slate-500 text-sm mb-6">
          {post.author} · {post.dateLabel}
        </p>
        <p className="rounded-xl border border-gold-200 bg-gold-50/80 px-4 py-3 text-sm text-slate-700 mb-8">
          Originally published by {post.author} on{" "}
          <a
            href={post.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-gold-800 hover:underline"
          >
            Riley Spector’s portfolio
          </a>
          . Republished here with credit.
        </p>
        <div className="space-y-4">
          {post.paragraphs.map((text, i) =>
            isBlogHeading(text) ? (
              <h2 key={i} className="text-cloud-dusk text-xl font-semibold pt-4">
                {text}
              </h2>
            ) : (
              <p key={i} className="text-slate-700 leading-relaxed">
                {text}
              </p>
            )
          )}
        </div>
      </article>
    </main>
  );
}
