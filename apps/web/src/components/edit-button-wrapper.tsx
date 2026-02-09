"use client";

import Link from "next/link";
import { useAuth } from "@/context/auth-context";

export default function EditButtonWrapper({
  authorId,
  slug,
}: {
  authorId: string;
  slug: string;
}) {
  const { user } = useAuth();

  if (!user || user.id !== authorId) return null;

  return (
    <Link
      href={`/recipes/${slug}/edit`}
      className="p-3 rounded-full backdrop-blur-md bg-black/40 text-white hover:bg-orange-500 hover:border-orange-500 border border-white/10 transition-all active:scale-95 group"
      title="Редактировать рецепт"
    >
      <svg
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
        />
      </svg>
    </Link>
  );
}
