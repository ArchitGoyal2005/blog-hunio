"use client";

import { signOut } from "@/lib/actions/auth";

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut()}
      className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
    >
      Sign out
    </button>
  );
}
