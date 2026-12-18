import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PostCard } from "@/components/marketing/post-card";
import { POSTS, postBySlug, postDate, readMinutes } from "@/lib/blog/posts";

export const dynamicParams = false;

export function generateStaticParams() {
  return POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">) {
  const post = postBySlug((await params).slug);
  return post ? { title: post.title, description: post.summary } : {};
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = postBySlug((await params).slug);
  if (!post) notFound();

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <Link href="/blog" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> All articles
      </Link>

      <article className="mt-2 rounded-2xl border bg-card p-5 sm:p-10">
        <p className="text-xs font-bold tracking-widest text-primary uppercase">{post.category}</p>
        <h1 className="mt-2 font-heading text-3xl leading-tight font-bold tracking-tight sm:text-4xl">{post.title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {postDate(post.date)} · {readMinutes(post)} min read
        </p>
        <p className="mt-5 text-lg leading-relaxed">{post.summary}</p>

        {post.sections.map((section) => (
          <section key={section.heading} className="mt-8">
            <h2 className="font-heading text-xl font-bold">{section.heading}</h2>
            {section.paragraphs?.map((text) => (
              <p key={text} className="mt-3 leading-7 text-muted-foreground">
                {text}
              </p>
            ))}
            {section.points && (
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-muted-foreground marker:text-primary">
                {section.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <Link
          href={post.cta.href}
          className="mt-10 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground outline-none hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-auto"
        >
          {post.cta.label} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </article>

      <section className="mt-10" aria-labelledby="more">
        <h2 id="more" className="font-heading text-xl font-bold">
          Read next
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {POSTS.filter((p) => p.slug !== post.slug)
            .slice(0, 2)
            .map((p) => (
              <PostCard key={p.slug} post={p} heading="h3" />
            ))}
        </div>
      </section>
    </main>
  );
}
