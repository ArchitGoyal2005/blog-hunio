"use client";

import { useState, useTransition } from "react";
import { addComment, deleteComment } from "@/lib/actions/comments";
import type { Comment, User } from "@/types";

interface CommentSectionProps {
  postId: string;
  comments: Comment[];
  currentUser: User | null;
}

export function CommentSection({
  postId,
  comments,
  currentUser,
}: CommentSectionProps) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await addComment(postId, formData);
      if (result?.error) {
        setError(result.error);
      }
    });
  }

  async function handleDelete(commentId: string) {
    startTransition(async () => {
      await deleteComment(commentId, postId);
    });
  }

  return (
    <section className="mt-10">
      <h3 className="mb-6 text-lg font-semibold text-zinc-900 dark:text-white">
        Comments ({comments.length})
      </h3>

      {currentUser && (
        <form action={handleSubmit} className="mb-8">
          <textarea
            name="comment_text"
            required
            rows={3}
            placeholder="Write a comment..."
            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500"
          />
          {error && (
            <p className="mt-1 text-sm text-red-600">{error}</p>
          )}
          <button
            type="submit"
            disabled={isPending}
            className="mt-3 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
          >
            {isPending ? "Posting..." : "Post Comment"}
          </button>
        </form>
      )}

      {!currentUser && (
        <p className="mb-6 rounded-lg border border-zinc-200 p-4 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          <a href="/auth/login" className="text-blue-600 hover:underline">
            Log in
          </a>{" "}
          to leave a comment.
        </p>
      )}

      <div className="space-y-4">
        {comments.map((comment) => (
          <div
            key={comment.id}
            className="rounded-lg border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-zinc-900 dark:text-white">
                  {comment.user?.name ?? "Anonymous"}
                </span>
                <time className="text-xs text-zinc-400">
                  {new Date(comment.created_at).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </time>
              </div>
              {currentUser &&
                (currentUser.role === "admin" ||
                  currentUser.id === comment.user_id) && (
                  <button
                    onClick={() => handleDelete(comment.id)}
                    disabled={isPending}
                    className="text-xs text-red-500 transition-colors hover:text-red-700"
                  >
                    Delete
                  </button>
                )}
            </div>
            <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {comment.comment_text}
            </p>
          </div>
        ))}
        {comments.length === 0 && (
          <p className="py-8 text-center text-sm text-zinc-400">
            No comments yet. Be the first!
          </p>
        )}
      </div>
    </section>
  );
}
