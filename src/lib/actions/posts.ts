"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { generateSummary } from "@/lib/ai";
import { getCurrentUser } from "./auth";

export async function createPost(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "author" && user.role !== "admin")) {
    return { error: "Unauthorized" };
  }

  const supabase = await createClient();

  const title = formData.get("title") as string;
  const body = formData.get("body") as string;
  const imageUrl = (formData.get("image_url") as string) || null;

  const { data: post, error } = await supabase
    .from("posts")
    .insert({
      title,
      body,
      image_url: imageUrl,
      author_id: user.id,
      summary: null,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  // Generate summary asynchronously — don't block the redirect
  generateSummary(body).then(async (summary) => {
    const supabaseForSummary = await createClient();
    await supabaseForSummary
      .from("posts")
      .update({ summary })
      .eq("id", post.id);
  });

  revalidatePath("/");
  redirect(`/posts/${post.id}`);
}

export async function updatePost(postId: string, formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };

  const supabase = await createClient();

  const { data: existingPost } = await supabase
    .from("posts")
    .select("author_id")
    .eq("id", postId)
    .single();

  if (!existingPost) return { error: "Post not found" };
  if (user.role !== "admin" && existingPost.author_id !== user.id) {
    return { error: "Unauthorized" };
  }

  const title = formData.get("title") as string;
  const body = formData.get("body") as string;
  const imageUrl = (formData.get("image_url") as string) || null;

  const updateData: Record<string, unknown> = { title, body };
  if (imageUrl) {
    updateData.image_url = imageUrl;
  }

  const { error } = await supabase
    .from("posts")
    .update(updateData)
    .eq("id", postId);

  if (error) return { error: error.message };

  // Re-generate summary if body changed
  generateSummary(body).then(async (summary) => {
    const supabaseForSummary = await createClient();
    await supabaseForSummary
      .from("posts")
      .update({ summary })
      .eq("id", postId);
  });

  revalidatePath(`/posts/${postId}`);
  revalidatePath("/");
  redirect(`/posts/${postId}`);
}

export async function deletePost(postId: string) {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };

  const supabase = await createClient();

  const { data: post } = await supabase
    .from("posts")
    .select("author_id")
    .eq("id", postId)
    .single();

  if (!post) return { error: "Post not found" };
  if (user.role !== "admin") {
    return { error: "Only admins can delete posts" };
  }

  const { error } = await supabase.from("posts").delete().eq("id", postId);
  if (error) return { error: error.message };

  revalidatePath("/");
  redirect("/");
}

export async function getPosts(
  page: number = 1,
  search: string = "",
  limit: number = 9
) {
  const supabase = await createClient();
  const offset = (page - 1) * limit;

  let query = supabase
    .from("posts")
    .select("*, author:users!posts_author_id_fkey(*)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (search) {
    query = query.ilike("title", `%${search}%`);
  }

  const { data, error, count } = await query;

  if (error) return { posts: [], total: 0, error: error.message };

  return { posts: data ?? [], total: count ?? 0 };
}

export async function getPost(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("posts")
    .select("*, author:users!posts_author_id_fkey(*)")
    .eq("id", id)
    .single();

  if (error) return null;
  return data;
}
