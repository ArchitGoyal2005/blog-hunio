import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth";
import { createPost } from "@/lib/actions/posts";
import { PostForm } from "@/components/PostForm";

export default async function NewPostPage() {
  const user = await getCurrentUser();

  if (!user || (user.role !== "author" && user.role !== "admin")) {
    redirect("/");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-2xl font-bold text-zinc-900 dark:text-white">
        Create New Post
      </h1>
      <PostForm action={createPost} submitLabel="Publish Post" />
    </div>
  );
}
