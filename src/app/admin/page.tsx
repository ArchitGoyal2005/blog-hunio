import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/actions/auth";
import { createClient } from "@/lib/supabase/server";
import { AdminCommentRow } from "./AdminCommentRow";

export default async function AdminPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== "admin") {
    redirect("/");
  }

  const supabase = await createClient();

  const [{ data: posts }, { data: comments }, { data: users }] =
    await Promise.all([
      supabase
        .from("posts")
        .select("*, author:users!posts_author_id_fkey(name)")
        .order("created_at", { ascending: false }),
      supabase
        .from("comments")
        .select("*, user:users!comments_user_id_fkey(name), post:posts(title)")
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("users")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-2xl font-bold text-zinc-900 dark:text-white">
        Admin Dashboard
      </h1>

      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Total Posts
          </p>
          <p className="mt-1 text-3xl font-bold text-zinc-900 dark:text-white">
            {posts?.length ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Total Comments
          </p>
          <p className="mt-1 text-3xl font-bold text-zinc-900 dark:text-white">
            {comments?.length ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Total Users
          </p>
          <p className="mt-1 text-3xl font-bold text-zinc-900 dark:text-white">
            {users?.length ?? 0}
          </p>
        </div>
      </div>

      {/* Posts table */}
      <section className="mb-10">
        <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-white">
          All Posts
        </h2>
        <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
              <tr>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Title
                </th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Author
                </th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Date
                </th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {posts?.map((post) => (
                <tr
                  key={post.id}
                  className="bg-white dark:bg-zinc-950"
                >
                  <td className="px-4 py-3 font-medium text-zinc-900 dark:text-white">
                    {post.title}
                  </td>
                  <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400">
                    {post.author?.name}
                  </td>
                  <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400">
                    {new Date(post.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-3">
                      <Link
                        href={`/posts/${post.id}`}
                        className="text-blue-600 hover:underline"
                      >
                        View
                      </Link>
                      <Link
                        href={`/posts/${post.id}/edit`}
                        className="text-zinc-600 hover:underline dark:text-zinc-400"
                      >
                        Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Comments table */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-white">
          Recent Comments
        </h2>
        <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
              <tr>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Comment
                </th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  By
                </th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  On Post
                </th>
                <th className="px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {comments?.map((comment) => (
                <AdminCommentRow key={comment.id} comment={comment} />
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
