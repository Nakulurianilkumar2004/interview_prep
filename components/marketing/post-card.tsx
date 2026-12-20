import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { postDate, readMinutes, type Post } from "@/lib/blog/posts";

export function PostCard({ post, heading: Heading = "h2" }: { post: Post; heading?: "h2" | "h3" }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="flex flex-col rounded-2xl border bg-card p-5 outline-none transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className="self-start rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">{post.category}</span>
      <Heading className="mt-3 font-heading text-lg leading-snug font-bold">{post.title}</Heading>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{post.summary}</p>
      <p className="mt-auto flex items-center justify-between gap-2 pt-4 text-xs text-muted-foreground">
        <span>
          {postDate(post.date)} · {readMinutes(post)} min read
        </span>
        <ArrowRight className="size-4 text-primary" aria-hidden />
      </p>
    </Link>
  );
}
