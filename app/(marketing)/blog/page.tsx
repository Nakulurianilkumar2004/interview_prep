import { PostCard } from "@/components/marketing/post-card";
import { POSTS } from "@/lib/blog/posts";

export const metadata = {
  title: "Blog",
  description: "Practical placement advice on resumes, DSA, aptitude tests and interviews.",
};

export default function BlogPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
      <header className="rounded-3xl bg-linear-to-br from-[#2b1d72] via-[#4a2fb8] to-[#3b2699] px-5 py-10 text-center text-white sm:py-14">
        <p className="text-xs font-bold tracking-widest text-violet-200 uppercase">Blog</p>
        <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight sm:text-5xl">Placement advice you can use</h1>
        <p className="mx-auto mt-3 max-w-xl text-violet-100">Short guides on resumes, coding practice, aptitude and interviews.</p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        {POSTS.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
    </main>
  );
}
