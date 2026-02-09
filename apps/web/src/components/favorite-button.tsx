"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/auth-context";
import { useToast } from "./toast-provider";
import { API_URL } from "@/lib/config";

export default function FavoriteButton({ recipeId }: { recipeId: string }) {
  const { user, token } = useAuth();
  const { showToast } = useToast();
  const [isLiked, setIsLiked] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && token) {
      fetch(`${API_URL}/recipes/${recipeId}/favorite`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => setIsLiked(data.isFavorite))
        .catch(console.error);
    } else {
      const favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
      setIsLiked(favorites.includes(recipeId));
    }
  }, [recipeId, user, token]);

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (loading) return;

    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 300);

    if (user && token) {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/recipes/${recipeId}/favorite`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setIsLiked(data.isFavorite);
          if (data.isFavorite) showToast("Добавлено в избранное", "success");
          else showToast("Удалено из избранного", "info");
        }
      } catch (e) {
        showToast("Ошибка синхронизации", "error");
      } finally {
        setLoading(false);
      }
    } else {
      const favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
      let newFavorites;

      if (favorites.includes(recipeId)) {
        newFavorites = favorites.filter((id: string) => id !== recipeId);
        setIsLiked(false);
        showToast("Удалено из избранного", "info");
      } else {
        newFavorites = [...favorites, recipeId];
        setIsLiked(true);
        showToast("Добавлено в избранное", "success");
      }
      localStorage.setItem("favorites", JSON.stringify(newFavorites));
    }
  };

  return (
    <button
      onClick={toggleFavorite}
      disabled={loading}
      className={`relative p-3 rounded-full backdrop-blur-md transition-all duration-300 group ${
        isLiked
          ? "bg-red-500/20 text-red-500 ring-1 ring-red-500/50"
          : "bg-black/40 text-white hover:bg-white/20 ring-1 ring-white/10"
      } ${isAnimating ? "scale-125" : "scale-100"}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill={isLiked ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={isLiked ? 0 : 2}
        className={`w-5 h-5 transition-transform ${isLiked ? "animate-pulse" : ""}`}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
        />
      </svg>
    </button>
  );
}
