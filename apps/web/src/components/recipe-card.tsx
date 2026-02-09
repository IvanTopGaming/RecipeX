"use client";

import Image from "next/image";
import Link from "next/link";
import FavoriteButton from "./favorite-button";
import ConfirmationModal from "./confirmation-modal";
import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import { useToast } from "./toast-provider";
import { useState } from "react";
import { motion } from "framer-motion";
import { API_URL } from "@/lib/config";

interface RecipeCardProps {
  recipe: any;
}

export default function RecipeCard({ recipe }: RecipeCardProps) {
  const { user, token } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();

  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);

  const rating =
    recipe.reviews && recipe.reviews.length > 0
      ? (
          recipe.reviews.reduce((a: any, b: any) => a + b.rating, 0) /
          recipe.reviews.length
        ).toFixed(1)
      : null;

  const isOwner = user?.id === recipe.authorId;
  const isAdmin = user?.role === "ADMIN";

  const confirmDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`${API_URL}/recipes/${recipe.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        setIsDeleted(true);
        showToast("Рецепт успешно удален", "success");
        router.refresh();
      } else {
        showToast("Не удалось удалить рецепт", "error");
      }
    } catch (e) {
      showToast("Ошибка сети", "error");
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowDeleteModal(true);
  };

  function DifficultyBadge({ level }: { level: string }) {
    const config: Record<string, { label: string; color: string }> = {
      EASY: {
        label: "Easy",
        color: "bg-green-500/20 text-green-400 border-green-500/30",
      },
      MEDIUM: {
        label: "Medium",
        color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
      },
      HARD: {
        label: "Hard",
        color: "bg-orange-500/20 text-orange-400 border-orange-500/30",
      },
      CHEF_LEVEL: {
        label: "Pro",
        color: "bg-red-500/20 text-red-400 border-red-500/30",
      },
    };
    const { label, color } = config[level] || config.MEDIUM;
    return (
      <span
        className={`px-2 py-1 rounded text-[10px] uppercase font-bold tracking-widest border ${color}`}
      >
        {label}
      </span>
    );
  }

  if (isDeleted) return null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3 }}
      className="h-full"
    >
      <div className="group relative flex flex-col h-full rounded-3xl bg-zinc-900/40 border border-white/5 overflow-hidden hover:border-orange-500/50 hover:shadow-2xl hover:shadow-orange-900/20 transition-all duration-500 hover:-translate-y-1">
        <Link
          href={`/recipes/${recipe.slug}`}
          className="absolute inset-0 z-10"
        />

        <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-800">
          {recipe.image ? (
            <Image
              src={recipe.image}
              alt={recipe.title}
              fill
              className="object-cover transition duration-700 group-hover:scale-110 group-hover:rotate-1"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-zinc-600 flex-col gap-2">
              <span className="text-4xl opacity-50">📷</span>
              <span className="text-xs font-medium">Нет фото</span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent opacity-90" />

          <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none">
            {recipe.categories?.[0] && (
              <span className="bg-black/60 backdrop-blur-md text-white text-[10px] uppercase font-bold px-3 py-1.5 rounded-full border border-white/10 shadow-lg">
                {recipe.categories[0].name}
              </span>
            )}
            <div className="flex gap-2 pointer-events-auto z-20">
              {(isOwner || isAdmin) && (
                <button
                  onClick={handleDeleteClick}
                  className="bg-black/60 text-zinc-400 hover:text-white hover:bg-red-500 p-2 rounded-full border border-white/10 backdrop-blur-md transition-all scale-90 group-hover:scale-100 shadow-lg"
                  title="Удалить рецепт"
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
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              )}
              <div className="scale-90 group-hover:scale-100 transition-transform">
                <FavoriteButton recipeId={recipe.id} />
              </div>
            </div>
          </div>
        </div>

        <div className="relative p-6 flex flex-col flex-1 -mt-10">
          <div className="flex justify-between items-end mb-4">
            <DifficultyBadge level={recipe.difficulty} />
            <div className="flex items-center gap-2">
              {rating && (
                <span className="text-xs font-bold text-white flex items-center gap-1 bg-white/10 px-2 py-1 rounded backdrop-blur-md">
                  <span className="text-orange-500">★</span> {rating}
                </span>
              )}
            </div>
          </div>

          <h3 className="text-xl font-bold text-white mb-2 group-hover:text-orange-500 transition-colors line-clamp-1 leading-tight">
            {recipe.title}
          </h3>

          <p className="text-sm text-zinc-400 line-clamp-2 mb-6 flex-1 leading-relaxed">
            {recipe.description}
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-white/5 mt-auto">
            <div className="flex items-center gap-2">
              <div className="relative w-6 h-6 rounded-full overflow-hidden bg-zinc-800 ring-1 ring-zinc-700 group-hover:ring-orange-500/50 transition-all">
                {recipe.author?.avatar ? (
                  <Image
                    src={recipe.author.avatar}
                    alt=""
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[8px] text-zinc-500">
                    ?
                  </div>
                )}
              </div>
              <span className="text-xs font-bold text-zinc-500 group-hover:text-zinc-300 transition-colors">
                {recipe.author?.name}
              </span>
            </div>
            <span className="text-xs font-bold text-zinc-500 bg-zinc-900 px-2 py-1 rounded border border-zinc-800 group-hover:border-zinc-700 transition-colors flex items-center gap-1">
              ⏱ {recipe.cookingTime} мин
            </span>
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={showDeleteModal}
        title="Удалить рецепт?"
        message={`Вы уверены, что хотите удалить "${recipe.title}"? Это действие невозможно отменить.`}
        confirmLabel="Да, удалить"
        isDanger={true}
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
    </motion.div>
  );
}
