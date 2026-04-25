import Link from "next/link";
import type { Post } from "@/types";

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const authorName = post.author?.name ?? "Unknown";
  const date = new Date(post.created_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <Link href={`/posts/${post.id}`} className="group block">
      <article className="flex h-full flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-all hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
        {post.image_url && (
          <div className="aspect-video w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
            <img
              src={post.image_url}
              alt={post.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        )}
        <div className="flex flex-1 flex-col p-5">
          <h2 className="mb-2 text-lg font-semibold text-zinc-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
            {post.title}
          </h2>
          {post.summary && (
            <p className="mb-4 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {post.summary.length > 150
                ? post.summary.slice(0, 150) + "..."
                : post.summary}
            </p>
          )}
          {!post.summary && (
            <p className="mb-4 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {post.body.length > 150
                ? post.body.slice(0, 150) + "..."
                : post.body}
            </p>
          )}
          <div className="flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {authorName}
            </span>
            <time className="text-xs text-zinc-400 dark:text-zinc-500">
              {date}
            </time>
          </div>
        </div>
      </article>
    </Link>
  );
}
