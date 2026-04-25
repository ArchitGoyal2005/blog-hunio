import { notFound } from "next/navigation";
import Link from "next/link";
import { getPost } from "@/lib/actions/posts";
import { getComments } from "@/lib/actions/comments";
import { getCurrentUser } from "@/lib/actions/auth";
import { CommentSection } from "@/components/CommentSection";
import { DeletePostButton } from "./DeletePostButton";

interface PostPageProps {
  params: Promise<{ id: string }>;
}

export default async function PostPage({ params }: PostPageProps) {
  const { id } = await params;
  const [post, comments, user] = await Promise.all([
    getPost(id),
    getComments(id),
    getCurrentUser(),
  ]);

  if (!post) notFound();

  const canEdit =
    user &&
    (user.role === "admin" ||
      (user.role === "author" && user.id === post.author_id));

  const canDelete = user && user.role === "admin";

  const date = new Date(post.created_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <article>
        {post.image_url && (
          <div className="mb-8 overflow-hidden rounded-xl">
            <img
              src={post.image_url}
              alt={post.title}
              className="h-64 w-full object-cover sm:h-80"
            />
          </div>
        )}

        <header className="mb-8">
          <h1 className="mb-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-white">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-500 dark:text-zinc-400">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">
              {post.author?.name ?? "Unknown"}
            </span>
            <span>&middot;</span>
            <time>{date}</time>
            {canEdit && (
              <>
                <span>&middot;</span>
                <Link
                  href={`/posts/${post.id}/edit`}
                  className="text-blue-600 hover:underline"
                >
                  Edit
                </Link>
              </>
            )}
            {canDelete && <DeletePostButton postId={post.id} />}
          </div>
        </header>

        {post.summary && (
          <div className="mb-8 rounded-lg border border-blue-100 bg-blue-50 p-5 dark:border-blue-900 dark:bg-blue-950">
            <h2 className="mb-2 text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
              AI Summary
            </h2>
            <p className="text-sm leading-relaxed text-blue-900 dark:text-blue-200">
              {post.summary}
            </p>
          </div>
        )}

        <div className="prose prose-zinc max-w-none dark:prose-invert">
          {post.body.split("\n").map((paragraph: string, i: number) =>
            paragraph.trim() ? (
              <p
                key={i}
                className="mb-4 leading-relaxed text-zinc-700 dark:text-zinc-300"
              >
                {paragraph}
              </p>
            ) : null
          )}
        </div>
      </article>

      <CommentSection postId={post.id} comments={comments} currentUser={user} />
    </div>
  );
}
