import { Suspense } from "react";
import { getPosts } from "@/lib/actions/posts";
import { PostCard } from "@/components/PostCard";
import { SearchBar } from "@/components/SearchBar";
import { Pagination } from "@/components/Pagination";
import type { Post } from "@/types";

interface HomePageProps {
  searchParams: Promise<{ page?: string; search?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const page = Number(params.page) || 1;
  const search = params.search ?? "";
  const limit = 9;

  const { posts, total } = await getPosts(page, search, limit);
  const totalPages = Math.ceil(total / limit);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-white">
          Latest Posts
        </h1>
        <p className="mt-2 text-zinc-500 dark:text-zinc-400">
          Discover stories, ideas, and insights
        </p>
      </div>

      <div className="mx-auto mb-8 max-w-xl">
        <Suspense>
          <SearchBar />
        </Suspense>
      </div>

      {search && (
        <p className="mb-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
          {total} result{total !== 1 ? "s" : ""} for &quot;{search}&quot;
        </p>
      )}

      {posts.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post: Post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center">
          <p className="text-lg text-zinc-400 dark:text-zinc-500">
            {search ? "No posts match your search." : "No posts yet."}
          </p>
        </div>
      )}

      <div className="mt-10">
        <Suspense>
          <Pagination currentPage={page} totalPages={totalPages} />
        </Suspense>
      </div>
    </div>
  );
}
