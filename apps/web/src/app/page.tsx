import HomeClient from "./home-client";

async function getRecipes(query?: string, category?: string, sort?: string) {
  try {
    const baseUrl = "http://api:3000";

    const url = new URL(`${baseUrl}/recipes`);
    if (query) url.searchParams.append("q", query);
    if (category) url.searchParams.append("category", category);
    if (sort) url.searchParams.append("sort", sort);

    const res = await fetch(url.toString(), { cache: "no-store" });
    if (!res.ok) return [];
    return res.json();
  } catch (e) {
    console.error("Failed to fetch recipes:", e);
    return [];
  }
}

async function getStats() {
  try {
    const baseUrl = "http://api:3000";
    const res = await fetch(`${baseUrl}/recipes/stats/global`, {
      cache: "no-store",
    });
    if (!res.ok) return { recipes: 0, chefs: 0, reviews: 0 };
    return res.json();
  } catch (e) {
    return { recipes: 0, chefs: 0, reviews: 0 };
  }
}

export default async function Home(props: {
  searchParams: Promise<{ search?: string; category?: string; sort?: string }>;
}) {
  const searchParams = await props.searchParams;
  const query = searchParams.search || "";
  const category = searchParams.category || "";
  const sort = searchParams.sort || "recent";

  const [recipes, stats] = await Promise.all([
    getRecipes(query, category, sort),
    getStats(),
  ]);

  return (
    <HomeClient
      recipes={recipes}
      stats={stats}
      query={query}
      category={category}
      sort={sort}
    />
  );
}
