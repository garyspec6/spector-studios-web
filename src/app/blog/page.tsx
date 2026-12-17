import Link from "next/link";
import type { Metadata } from "next";
import { BLOG_POSTS, PORTFOLIO_BLOG_URL, PORTFOLIO_URL } from "@/lib/portfolio";

export const metadata: Metadata = {
  title: "Blog | Spector Studios",
  description: "Articles by Riley Spector on film production, originally published on her portfolio.",
};

export default function BlogIndexPage() {
  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-3xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2">Blog</h1>
        <p className="text-slate-600 mb-8">
          Articles by Riley Spector. Originally published on{" "}
          <a
            href={PORTFOLIO_BLOG_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold-800 font-medium hover:underline"
          >
            rileyspectorr.wixsite.com/portfolio
          </a>
          .
        </p>

        <ul className="space-y-6">
          {BLOG_POSTS.map((post) => (
            <li key={post.slug} className="surface-card p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-gold-800">
                {post.dateLabel} · {post.author}
              </p>
              <h2 className="text-xl font-bold text-cloud-dusk mt-1">
                <Link href={`/blog/${post.slug}`} className="hover:text-gold-800">
                  {post.title}
                </Link>
              </h2>
              <p className="text-slate-600 text-sm mt-2 leading-relaxed">{post.paragraphs[0]}</p>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium">
                <Link href={`/blog/${post.slug}`} className="text-gold-800 hover:underline">
                  Read on Spector Studios
                </Link>
                <a
                  href={post.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gold-800 hover:underline"
                >
                  Original on the portfolio
                </a>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-10 text-sm text-slate-500">
          More at{" "}
          <a href={PORTFOLIO_URL} className="text-gold-800 font-medium hover:underline" target="_blank" rel="noopener noreferrer">
            Riley Spector’s portfolio
          </a>
          .
        </p>
      </div>
    </main>
  );
}
