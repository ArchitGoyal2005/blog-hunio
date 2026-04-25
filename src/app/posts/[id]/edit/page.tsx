import { notFound, redirect } from "next/navigation";
import { getPost, updatePost } from "@/lib/actions/posts";
import { getCurrentUser } from "@/lib/actions/auth";
import { PostForm } from "@/components/PostForm";

interface EditPostPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPostPage({ params }: EditPostPageProps) {
  const { id } = await params;
  const [post, user] = await Promise.all([getPost(id), getCurrentUser()]);

  if (!post) notFound();

  if (
    !user ||
    (user.role !== "admin" &&
      !(user.role === "author" && user.id === post.author_id))
  ) {
    redirect("/");
  }

  async function handleUpdate(formData: FormData) {
    "use server";
    return updatePost(id, formData);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-2xl font-bold text-zinc-900 dark:text-white">
        Edit Post
      </h1>
      <PostForm
        action={handleUpdate}
        initialData={post}
        submitLabel="Update Post"
      />
    </div>
  );
}
