import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import ReviewsSection from "./reviews";
import FavoriteButton from "@/components/favorite-button";
import ShareButton from "@/components/share-button";
import PrintButton from "@/components/print-button";
import RecipeIngredients from "@/components/recipe-ingredients";
import CookingMode from "@/components/cooking-mode";
import EditButtonWrapper from "@/components/edit-button-wrapper";
import BackButton from "@/components/back-button";

async function getRecipe(slug: string) {
  try {
    const decoded = decodeURIComponent(slug);
    const encoded = encodeURIComponent(decoded);
    const url = `http://api:3000/recipes/${encoded}`;

    console.log(`[SSR] Fetching recipe: ${url}`);

    const res = await fetch(url, { cache: "no-store" });

    if (!res.ok) {
      console.error(
        `[SSR] Error fetching recipe: ${res.status} ${res.statusText}`,
      );
      return null;
    }

    return res.json();
  } catch (e) {
    console.error("[SSR] Network error fetching recipe:", e);
    return null;
  }
}

async function getRelatedRecipes(slug: string) {
  try {
    const decoded = decodeURIComponent(slug);
    const encoded = encodeURIComponent(decoded);
    const res = await fetch(`http://api:3000/recipes/${encoded}/related`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    return res.json();
  } catch (e) {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const recipe = await getRecipe(slug);
  if (!recipe) return { title: "Рецепт не найден" };
  return {
    title: `${recipe.title} — Рецепт на RecipeX`,
    description: recipe.description?.slice(0, 160),
    openGraph: {
      title: recipe.title,
      description: recipe.description?.slice(0, 160),
      images: recipe.image ? [recipe.image] : [],
      type: "article",
    },
  };
}

export default async function RecipePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const recipe = await getRecipe(slug);

  if (!recipe) return notFound();

  const relatedRecipes = await getRelatedRecipes(slug);

  const rating =
    recipe.reviews.length > 0
      ? (
          recipe.reviews.reduce((a: any, b: any) => a + b.rating, 0) /
          recipe.reviews.length
        ).toFixed(1)
      : null;

  const difficultyMap: Record<string, string> = {
    EASY: "Легко",
    MEDIUM: "Средне",
    HARD: "Сложно",
    CHEF_LEVEL: "Шеф",
  };

  return (
    <div className="bg-zinc-950 min-h-screen pb-20 selection:bg-orange-500/30">
      <div className="relative h-[85vh] w-full group print:h-[40vh]">
        {recipe.image && (
          <Image
            src={recipe.image}
            alt={recipe.title}
            fill
            className="object-cover"
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-zinc-950" />

        <div className="absolute top-24 left-0 w-full px-6 z-20 no-print">
          <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
            <BackButton />
            <div className="flex items-center gap-3">
              <EditButtonWrapper
                authorId={recipe.author?.id}
                slug={recipe.slug}
              />
              <PrintButton />
              <ShareButton />
              <div className="bg-black/40 backdrop-blur-xl rounded-full border border-white/10 flex items-center justify-center">
                <FavoriteButton recipeId={recipe.id} />
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 w-full px-6 pb-20 pt-32 max-w-7xl mx-auto z-10 flex flex-col justify-end h-full pointer-events-none">
          <div className="pointer-events-auto animate-fade-in">
            <div className="flex flex-wrap gap-3 mb-6 no-print">
              {recipe.categories?.map((c: any) => (
                <span
                  key={c.id}
                  className="bg-orange-600 text-white px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest shadow-lg shadow-orange-900/50"
                >
                  {c.name}
                </span>
              ))}
              {rating && (
                <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-white text-xs font-bold uppercase">
                  <span className="text-orange-400 text-sm">★</span> {rating} (
                  {recipe.reviews.length})
                </div>
              )}
            </div>

            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white mb-8 drop-shadow-2xl tracking-tight leading-none max-w-4xl print:text-black print:drop-shadow-none">
              {recipe.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 md:gap-8 text-sm md:text-base font-bold text-white/90">
              <div className="flex items-center gap-3 bg-zinc-900/80 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10 shadow-xl">
                <span className="text-2xl">⏱</span>
                <div className="flex flex-col leading-none">
                  <span className="text-[10px] text-zinc-400 uppercase tracking-wider">
                    Время
                  </span>
                  <span>{recipe.cookingTime} мин</span>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-zinc-900/80 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10 shadow-xl">
                <span className="text-2xl">🔥</span>
                <div className="flex flex-col leading-none">
                  <span className="text-[10px] text-zinc-400 uppercase tracking-wider">
                    Калории
                  </span>
                  <span>{recipe.calories || "---"} ккал</span>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-zinc-900/80 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10 shadow-xl">
                <span className="text-2xl">👨‍🍳</span>
                <div className="flex flex-col leading-none">
                  <span className="text-[10px] text-zinc-400 uppercase tracking-wider">
                    Сложность
                  </span>
                  <span>
                    {difficultyMap[recipe.difficulty] || recipe.difficulty}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 -mt-8 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
          <div className="lg:col-span-4 space-y-8 order-2 lg:order-1">
            <div className="sticky top-28 space-y-8 print:static">
              <div className="p-6 rounded-3xl border border-zinc-800 bg-zinc-900/50 backdrop-blur-sm flex items-center gap-5">
                <div className="relative w-16 h-16 rounded-full overflow-hidden bg-zinc-800 ring-4 ring-zinc-800">
                  {recipe.author?.avatar && (
                    <Image
                      src={recipe.author.avatar}
                      alt="Author"
                      fill
                      className="object-cover"
                    />
                  )}
                </div>
                <div>
                  <p className="text-xs text-orange-500 uppercase font-black tracking-widest mb-1">
                    Автор рецепта
                  </p>
                  <p className="text-white font-bold text-xl">
                    {recipe.author?.name || "RecipeX Chef"}
                  </p>
                </div>
              </div>

              <div className="lg:hidden no-print">
                <CookingMode
                  steps={recipe.steps}
                  ingredients={recipe.ingredients}
                />
              </div>

              <RecipeIngredients ingredients={recipe.ingredients} />
            </div>
          </div>

          <div className="lg:col-span-8 order-1 lg:order-2">
            <div className="hidden lg:block mb-10 no-print">
              <CookingMode
                steps={recipe.steps}
                ingredients={recipe.ingredients}
              />
            </div>

            <div className="prose prose-xl prose-invert max-w-none mb-16 print:prose-black">
              <p className="text-zinc-300 leading-relaxed font-light first-letter:text-5xl first-letter:font-bold first-letter:text-orange-500 first-letter:mr-1 first-letter:float-left">
                {recipe.description}
              </p>
            </div>

            <div className="mb-16">
              <h2 className="text-4xl font-bold text-white mb-10 flex items-center gap-4 print:text-black">
                <span className="w-10 h-10 rounded-full bg-orange-600 flex items-center justify-center text-xl shadow-lg shadow-orange-900/50 print:hidden">
                  🔪
                </span>
                Приготовление
              </h2>
              <div className="space-y-12">
                {recipe.steps.map((step: any, idx: number) => (
                  <div
                    key={step.id}
                    className="group relative pl-8 border-l-2 border-zinc-800 hover:border-orange-500/50 transition-colors print:border-l-4 print:border-black"
                  >
                    <span className="absolute -left-[19px] top-0 flex h-9 w-9 items-center justify-center rounded-full bg-zinc-950 border-4 border-zinc-800 text-zinc-500 font-bold group-hover:border-orange-500 group-hover:text-white transition-all text-sm print:bg-white print:border-black print:text-black">
                      {step.order}
                    </span>
                    <div className="pt-1 pl-6">
                      <p className="text-zinc-200 text-xl leading-relaxed font-medium group-hover:text-white transition-colors print:text-black">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="no-print">
              <ReviewsSection slug={slug} initialReviews={recipe.reviews} />
            </div>

            {relatedRecipes.length > 0 && (
              <div className="mt-24 pt-16 border-t border-zinc-800 no-print">
                <h2 className="text-3xl font-bold text-white mb-10">
                  Похожие рецепты
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {relatedRecipes.map((r: any) => (
                    <Link
                      href={`/recipes/${r.slug}`}
                      key={r.id}
                      className="group flex gap-5 bg-zinc-900/30 rounded-2xl p-4 border border-zinc-800 hover:border-zinc-700 transition-all hover:bg-zinc-900"
                    >
                      <div className="relative w-32 h-32 rounded-xl overflow-hidden flex-shrink-0 bg-zinc-800">
                        {r.image && (
                          <Image
                            src={r.image}
                            alt={r.title}
                            fill
                            className="object-cover group-hover:scale-110 transition duration-500"
                          />
                        )}
                      </div>
                      <div className="flex flex-col justify-center">
                        <h4 className="font-bold text-white text-lg leading-tight mb-2 group-hover:text-orange-500 transition-colors">
                          {r.title}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium">
                          <span>
                            {difficultyMap[r.difficulty] || r.difficulty}
                          </span>
                          <span>•</span>
                          <span>{r.cookingTime} мин</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
