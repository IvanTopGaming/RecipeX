"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RecipeCard from "@/components/recipe-card";
import { useAuth } from "@/context/auth-context";
import { API_URL } from "@/lib/config";

export default function FavoritesPage() {
  const { user, token } = useAuth();
  const [recipes, setRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        if (user && token) {
          const res = await fetch(`${API_URL}/recipes/favorites/me`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const data = await res.json();
            setRecipes(data);
          }
        } else {
          const storedFavorites = JSON.parse(
            localStorage.getItem("favorites") || "[]",
          );
          if (storedFavorites.length === 0) {
            setRecipes([]);
          } else {
            const query = storedFavorites.join(",");
            const res = await fetch(`${API_URL}/recipes?ids=${query}`);
            if (res.ok) {
              const data = await res.json();
              setRecipes(data);
            }
          }
        }
      } catch (error) {
        console.error("Failed to fetch favorites", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, [user, token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 pt-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="h-10 w-64 bg-zinc-900 rounded-xl mb-12 animate-pulse"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="aspect-[4/3] bg-zinc-900 rounded-3xl animate-pulse"
              ></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 py-12 px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 border-b border-zinc-800 pb-8 flex flex-col md:flex-row md:items-end gap-4 justify-between">
          <div>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-2 tracking-tight">
              Избранное
            </h1>
            <p className="text-zinc-400">
              Коллекция ваших кулинарных открытий{" "}
              {user ? "(синхронизировано)" : "(локально)"}
            </p>
          </div>
          <span className="bg-zinc-900 text-zinc-300 px-4 py-2 rounded-full text-sm font-bold border border-zinc-800">
            {recipes.length} рецептов
          </span>
        </div>

        {recipes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 bg-zinc-900/30 rounded-[3rem] border border-zinc-800 border-dashed text-center px-6">
            <div className="w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center mb-6 shadow-inner border border-zinc-800 group">
              <svg
                className="w-10 h-10 text-zinc-600 group-hover:text-red-500 transition-colors duration-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">
              Ваша книга пуста
            </h3>
            <p className="text-zinc-500 max-w-md mx-auto mb-10 leading-relaxed">
              Добавляйте понравившиеся рецепты, нажимая на сердечко. Они будут
              храниться здесь.
            </p>
            <Link
              href="/"
              className="bg-white text-zinc-950 hover:bg-zinc-200 px-8 py-4 rounded-xl font-bold transition-all shadow-xl shadow-white/5 active:scale-95"
            >
              Искать вдохновение
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {recipes.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
