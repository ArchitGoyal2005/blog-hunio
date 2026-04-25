"use client";

import { useTransition } from "react";
import { deleteComment } from "@/lib/actions/comments";

interface AdminCommentRowProps {
  comment: {
    id: string;
    comment_text: string;
    post_id: string;
    user?: { name: string } | null;
    post?: { title: string } | null;
  };
}

export function AdminCommentRow({ comment }: AdminCommentRowProps) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!confirm("Delete this comment?")) return;
    startTransition(async () => {
      await deleteComment(comment.id, comment.post_id);
    });
  }

  return (
    <tr className="bg-white dark:bg-zinc-950">
      <td className="max-w-xs truncate px-4 py-3 text-zinc-700 dark:text-zinc-300">
        {comment.comment_text}
      </td>
      <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400">
        {comment.user?.name ?? "Unknown"}
      </td>
      <td className="max-w-[200px] truncate px-4 py-3 text-zinc-500 dark:text-zinc-400">
        {comment.post?.title ?? "—"}
      </td>
      <td className="px-4 py-3">
        <button
          onClick={handleDelete}
          disabled={isPending}
          className="text-red-500 hover:underline disabled:opacity-50"
        >
          {isPending ? "..." : "Delete"}
        </button>
      </td>
    </tr>
  );
}
