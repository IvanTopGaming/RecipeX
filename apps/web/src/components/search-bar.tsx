"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useToast } from "./toast-provider";
import { API_URL } from "@/lib/config";

export default function SearchBar({
  initialQuery = "",
  initialCategory = "",
}: {
  initialQuery?: string;
  initialCategory?: string;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.length < 2) {
        setResults([]);
        return;
      }
      setIsLoading(true);
      try {
        const res = await fetch(`${API_URL}/recipes?q=${query}`);

        if (res.status === 429) {
          showToast("Слишком много запросов. Пожалуйста, подождите.", "error");
          setIsLoading(false);
          return;
        }

        if (res.ok) {
          const data = await res.json();
          setResults(data.slice(0, 5));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query, showToast]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsFocused(false);
    const params = new URLSearchParams();
    if (query) params.set("search", query);
    if (initialCategory) params.set("category", initialCategory);
    router.push(`/?${params.toString()}`);
  };

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/80 backdrop-blur-sm z-[9000] transition-opacity duration-500 ${isFocused ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        aria-hidden="true"
      />

      <div
        ref={wrapperRef}
        className={`relative w-full max-w-2xl mx-auto transition-all duration-300 ${isFocused ? "z-[9001]" : "z-40"} ${isFocused ? "scale-105" : "scale-100"}`}
      >
        <form onSubmit={handleSubmit} className="relative group">
          <div className="absolute inset-y-0 left-0 flex items-center pl-6 pointer-events-none">
            <svg
              className={`w-6 h-6 transition-colors duration-300 ${isFocused ? "text-orange-500" : "text-zinc-500"}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              ></path>
            </svg>
          </div>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            type="text"
            className={`block w-full py-6 pl-16 pr-6 text-xl text-white rounded-2xl bg-zinc-900 border-2 outline-none transition-all shadow-2xl placeholder-zinc-600 ${
              isFocused
                ? "border-orange-500/50 ring-4 ring-orange-500/10"
                : "border-zinc-800 hover:border-zinc-700"
            }`}
            placeholder="Найти рецепт..."
          />
          {isLoading && (
            <div className="absolute inset-y-0 right-6 flex items-center">
              <div className="w-5 h-5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </form>

        {isFocused && query.length >= 2 && (
          <div className="absolute top-full mt-4 w-full bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300">
            {results.length > 0 ? (
              <>
                <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
                  {results.map((recipe, idx) => (
                    <Link
                      key={recipe.id}
                      href={`/recipes/${recipe.slug}`}
                      onClick={() => setIsFocused(false)}
                      className={`flex items-start gap-4 p-4 hover:bg-zinc-800/50 transition-colors border-b border-zinc-800/50 last:border-0 group ${idx === 0 ? "bg-zinc-800/20" : ""}`}
                    >
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-zinc-800 ring-1 ring-zinc-700 group-hover:ring-orange-500/50 transition-all">
                        {recipe.image && (
                          <Image
                            src={recipe.image}
                            alt=""
                            fill
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 py-1">
                        <h4 className="text-white font-bold text-base truncate group-hover:text-orange-500 transition-colors">
                          {recipe.title}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs font-bold text-zinc-500 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">
                            {recipe.cookingTime} мин
                          </span>
                          <span className="text-xs text-zinc-500 truncate">
                            Автор: {recipe.author?.name}
                          </span>
                        </div>
                      </div>
                      <div className="self-center">
                        <svg
                          className="w-5 h-5 text-zinc-600 group-hover:text-orange-500 -translate-x-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </div>
                    </Link>
                  ))}
                </div>
                <button
                  onClick={handleSubmit}
                  className="w-full py-4 bg-zinc-950 hover:bg-zinc-900 text-center text-sm text-orange-500 font-bold border-t border-zinc-800 transition-colors flex items-center justify-center gap-2"
                >
                  Показать все результаты ({results.length}+)
                </button>
              </>
            ) : (
              <div className="p-8 text-center">
                <p className="text-zinc-500">
                  Ничего не найдено по запросу{" "}
                  <span className="text-white">"{query}"</span>
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
