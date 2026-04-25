"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "./auth";

export async function addComment(postId: string, formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return { error: "You must be logged in to comment" };

  const commentText = formData.get("comment_text") as string;
  if (!commentText?.trim()) return { error: "Comment cannot be empty" };

  const supabase = await createClient();

  const { error } = await supabase.from("comments").insert({
    post_id: postId,
    user_id: user.id,
    comment_text: commentText.trim(),
  });

  if (error) return { error: error.message };

  revalidatePath(`/posts/${postId}`);
  return { success: true };
}

export async function getComments(postId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("comments")
    .select("*, user:users!comments_user_id_fkey(*)")
    .eq("post_id", postId)
    .order("created_at", { ascending: true });

  if (error) return [];
  return data ?? [];
}

export async function deleteComment(commentId: string, postId: string) {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };

  const supabase = await createClient();

  if (user.role !== "admin") {
    const { data: comment } = await supabase
      .from("comments")
      .select("user_id")
      .eq("id", commentId)
      .single();

    if (!comment || comment.user_id !== user.id) {
      return { error: "Unauthorized" };
    }
  }

  const { error } = await supabase
    .from("comments")
    .delete()
    .eq("id", commentId);

  if (error) return { error: error.message };

  revalidatePath(`/posts/${postId}`);
  return { success: true };
}
