"use client";

import Link from "next/link";
import Image from "next/image";
import FavoriteButton from "@/components/favorite-button";
import SearchBar from "@/components/search-bar";
import { motion } from "framer-motion";

function getNoun(number: number, one: string, two: string, five: string) {
  let n = Math.abs(number);
  n %= 100;
  if (n >= 5 && n <= 20) return five;
  n %= 10;
  if (n === 1) return one;
  if (n >= 2 && n <= 4) return two;
  return five;
}

function DifficultyBadge({ level }: { level: string }) {
  const config: Record<string, { label: string; color: string }> = {
    EASY: {
      label: "Легко",
      color: "text-green-400 bg-green-400/10 border-green-400/20",
    },
    MEDIUM: {
      label: "Средне",
      color: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
    },
    HARD: {
      label: "Сложно",
      color: "text-orange-400 bg-orange-400/10 border-orange-400/20",
    },
    CHEF_LEVEL: {
      label: "Шеф",
      color: "text-red-400 bg-red-400/10 border-red-400/20",
    },
  };
  const { label, color } = config[level] || config.MEDIUM;
  return (
    <span
      className={`px-2.5 py-1 rounded-md text-[10px] uppercase font-bold tracking-wider border ${color}`}
    >
      {label}
    </span>
  );
}

const CATEGORIES = [
  { name: "Все", slug: "", icon: "🍽️", gradient: "from-zinc-700 to-zinc-900" },
  {
    name: "Завтраки",
    slug: "breakfast",
    icon: "🍳",
    gradient: "from-orange-400 to-orange-600",
  },
  {
    name: "Обед",
    slug: "lunch",
    icon: "🥗",
    gradient: "from-green-400 to-green-600",
  },
  {
    name: "Ужин",
    slug: "dinner",
    icon: "🍝",
    gradient: "from-red-400 to-red-600",
  },
  {
    name: "Десерты",
    slug: "dessert",
    icon: "🍰",
    gradient: "from-pink-400 to-pink-600",
  },
  {
    name: "Супы",
    slug: "soup",
    icon: "🥣",
    gradient: "from-yellow-400 to-yellow-600",
  },
  {
    name: "Напитки",
    slug: "drinks",
    icon: "🍹",
    gradient: "from-blue-400 to-blue-600",
  },
];

interface HomeClientProps {
  recipes: any[];
  stats: { recipes: number; chefs: number; reviews: number };
  query: string;
  category: string;
  sort: string;
}

export default function HomeClient({
  recipes,
  stats,
  query,
  category,
  sort,
}: HomeClientProps) {
  return (
    <main className="min-h-screen bg-zinc-950 selection:bg-orange-500/30 overflow-x-hidden">
      <div className="relative px-6 pt-4 lg:px-8 border-b border-white/5 bg-zinc-950">
        <div className="absolute top-0 right-0 -z-10 transform-gpu overflow-hidden blur-3xl opacity-20">
          <div
            className="aspect-[1108/632] w-[69.25rem] bg-gradient-to-r from-[#ff80b5] to-[#9089fc] opacity-20"
            style={{
              clipPath:
                "polygon(73.6% 51.7%, 91.7% 11.8%, 100% 46.4%, 97.4% 82.2%, 92.5% 84.9%, 75.7% 64%, 55.3% 47.5%, 46.5% 49.4%, 45% 62.9%, 50.3% 87.2%, 21.3% 64.1%, 0.1% 100%, 5.4% 51.1%, 21.4% 63.9%, 58.9% 0.2%, 73.6% 51.7%)",
            }}
          ></div>
        </div>

        <div className="mx-auto max-w-5xl pb-24 pt-16 sm:pb-32 sm:pt-20">
          <div className="text-center">
            <h1 className="text-5xl font-black tracking-tight text-white sm:text-7xl mb-8 drop-shadow-2xl leading-tight">
              Найди свой
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-red-500 to-orange-600 pb-2 mt-2">
                идеальный вкус
              </span>
            </h1>
            <p className="mt-4 text-xl text-zinc-400 max-w-2xl mx-auto font-light leading-relaxed">
              Платформа для тех, кто любит готовить. От простых завтраков до
              высокой кухни — объединяем вкусы и людей.
            </p>

            <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto mt-12 border-y border-white/5 py-8">
              <div>
                <div className="text-3xl font-black text-white">
                  {stats.recipes}
                </div>
                <div className="text-xs text-zinc-500 uppercase tracking-widest mt-1">
                  {getNoun(stats.recipes, "Рецепт", "Рецепта", "Рецептов")}
                </div>
              </div>
              <div>
                <div className="text-3xl font-black text-white">
                  {stats.chefs}
                </div>
                <div className="text-xs text-zinc-500 uppercase tracking-widest mt-1">
                  {getNoun(
                    stats.chefs,
                    "Шеф-повар",
                    "Шеф-повара",
                    "Шеф-поваров",
                  )}
                </div>
              </div>
              <div>
                <div className="text-3xl font-black text-white">
                  {stats.reviews}
                </div>
                <div className="text-xs text-zinc-500 uppercase tracking-widest mt-1">
                  {getNoun(stats.reviews, "Отзыв", "Отзыва", "Отзывов")}
                </div>
              </div>
            </div>

            <div className="mt-12 flex flex-col items-center justify-center gap-10">
              <SearchBar initialQuery={query} initialCategory={category} />

              <div className="flex flex-wrap justify-center gap-4 w-full">
                {CATEGORIES.map((cat) => {
                  const isActive = cat.slug === category;
                  const href = `/?${new URLSearchParams({
                    ...(query ? { search: query } : {}),
                    ...(cat.slug ? { category: cat.slug } : {}),
                    sort,
                  }).toString()}`;

                  return (
                    <Link
                      key={cat.name}
                      href={href}
                      scroll={false}
                      className={`group relative flex items-center gap-3 px-6 py-4 rounded-2xl transition-all duration-300 border ${
                        isActive
                          ? "bg-zinc-900 border-orange-500/50 shadow-[0_0_20px_rgba(234,88,12,0.2)] -translate-y-1 scale-105"
                          : "bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900 hover:-translate-y-1"
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-lg bg-gradient-to-br ${cat.gradient} shadow-lg text-white font-bold group-hover:scale-110 transition-transform`}
                      >
                        {cat.icon}
                      </div>
                      <div className="text-left">
                        <span
                          className={`block text-sm font-bold ${isActive ? "text-white" : "text-zinc-300 group-hover:text-white"}`}
                        >
                          {cat.name}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 lg:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b border-zinc-800 pb-6 gap-4">
          <div>
            <h2 className="text-4xl font-black text-white flex items-center gap-3">
              {query ? `Поиск: "${query}"` : "Лента рецептов"}
            </h2>
            <p className="text-zinc-500 text-base mt-2">
              Свежие идеи от сообщества шеф-поваров
            </p>
          </div>

          <div className="flex items-center gap-2 bg-zinc-900/80 p-1.5 rounded-xl border border-zinc-800 backdrop-blur-sm">
            <Link
              href={`/?${new URLSearchParams({ ...(query ? { search: query } : {}), ...(category ? { category } : {}), sort: "recent" }).toString()}`}
              scroll={false}
              className={`px-6 py-2.5 text-sm font-bold rounded-lg transition-all ${sort === "recent" ? "bg-zinc-800 text-white shadow-lg" : "text-zinc-500 hover:text-zinc-300"}`}
            >
              Новое
            </Link>
            <Link
              href={`/?${new URLSearchParams({ ...(query ? { search: query } : {}), ...(category ? { category } : {}), sort: "popular" }).toString()}`}
              scroll={false}
              className={`px-6 py-2.5 text-sm font-bold rounded-lg transition-all ${sort === "popular" ? "bg-orange-600 text-white shadow-lg shadow-orange-900/20" : "text-zinc-500 hover:text-zinc-300"}`}
            >
              Популярное 🔥
            </Link>
          </div>
        </div>

        {recipes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-40 rounded-[3rem] bg-zinc-900/20 border border-dashed border-zinc-800 group hover:border-zinc-700 transition-colors">
            <div className="w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center mb-6 shadow-inner border border-zinc-800 group-hover:scale-110 transition-transform duration-500">
              <span className="text-4xl">🧑‍🍳</span>
            </div>
            <p className="text-3xl font-bold text-white mb-2">Пусто на кухне</p>
            <p className="text-zinc-500 mt-2 max-w-md text-center">
              Мы не нашли рецептов по вашему запросу. Попробуйте изменить
              категорию или поисковые слова.
            </p>
            {(query || category) && (
              <Link
                href="/"
                className="mt-8 text-sm text-orange-500 hover:text-white hover:bg-orange-500 font-bold transition-all uppercase tracking-wider border border-orange-500/20 px-8 py-3 rounded-full hover:shadow-lg hover:shadow-orange-500/20"
              >
                Сбросить все фильтры
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {recipes.map((recipe, idx) => (
              <RecipeCardWrapper key={recipe.id} recipe={recipe} index={idx} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function RecipeCardWrapper({ recipe, index }: { recipe: any; index: number }) {
  const rating =
    recipe.reviews && recipe.reviews.length > 0
      ? (
          recipe.reviews.reduce((a: any, b: any) => a + b.rating, 0) /
          recipe.reviews.length
        ).toFixed(1)
      : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: "easeOut" }}
      className="h-full"
    >
      <div className="group relative flex flex-col h-full hover:-translate-y-2 transition-transform duration-500">
        <Link
          href={`/recipes/${recipe.slug}`}
          className="absolute inset-0 z-10"
        />
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border border-zinc-800 bg-zinc-900 shadow-2xl shadow-black/50">
          {recipe.image ? (
            <Image
              src={recipe.image}
              alt={recipe.title}
              fill
              className="object-cover transition duration-700 group-hover:scale-110 group-hover:saturate-110"
            />
          ) : (
            <div className="w-full h-full bg-zinc-800 flex items-center justify-center text-zinc-600">
              Нет фото
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent opacity-90" />

          <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none">
            {recipe.categories?.[0] && (
              <span className="bg-white/20 backdrop-blur-md text-white text-[10px] uppercase font-bold px-3 py-1.5 rounded-full border border-white/10 shadow-lg">
                {recipe.categories[0].name}
              </span>
            )}
            <div className="pointer-events-auto z-20 scale-90 group-hover:scale-100 transition-transform">
              <FavoriteButton recipeId={recipe.id} />
            </div>
          </div>

          <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
            <DifficultyBadge level={recipe.difficulty} />
            <div className="flex gap-2">
              {rating && (
                <span className="text-xs font-bold text-white bg-orange-500/90 backdrop-blur-md px-2 py-1 rounded-lg flex items-center gap-1 shadow-lg shadow-orange-900/20">
                  ★ {rating}
                </span>
              )}
              <span className="text-xs font-bold text-zinc-300 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/5 flex items-center gap-1.5">
                ⏱ {recipe.cookingTime} мин
              </span>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col flex-1 px-2">
          <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-orange-500 transition-colors line-clamp-1">
            {recipe.title}
          </h3>
          <p className="text-sm text-zinc-400 line-clamp-2 mb-5 flex-1 leading-relaxed">
            {recipe.description}
          </p>

          <div className="flex items-center gap-3 pt-4 border-t border-zinc-800/50 mt-auto">
            <div className="relative w-8 h-8 rounded-full overflow-hidden bg-zinc-800 ring-2 ring-zinc-800 group-hover:ring-orange-500/50 transition-all">
              {recipe.author?.avatar ? (
                <Image
                  src={recipe.author.avatar}
                  alt=""
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[10px] text-zinc-500">
                  ?
                </div>
              )}
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-1">
                Шеф-повар
              </span>
              <span className="text-xs font-bold text-zinc-300 group-hover:text-white transition-colors">
                {recipe.author?.name}
              </span>
            </div>
            <span className="text-xs text-zinc-600 ml-auto font-mono">
              {new Date(recipe.createdAt).toLocaleDateString("ru-RU")}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
