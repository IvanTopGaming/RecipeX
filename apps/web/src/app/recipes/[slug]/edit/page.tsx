"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useToast } from "@/components/toast-provider";
import { useAuth } from "@/context/auth-context";
import { API_URL } from "@/lib/config";

export default function EditRecipePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { showToast } = useToast();
  const { token, user, isLoading } = useAuth();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [recipeId, setRecipeId] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    cookingTime: "",
    calories: "",
    difficulty: "MEDIUM",
    categorySlug: "",
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const [ingredients, setIngredients] = useState([{ name: "", amount: "" }]);
  const [steps, setSteps] = useState([{ description: "" }]);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }

    fetch(`${API_URL}/recipes/${encodeURIComponent(resolvedParams.slug)}`)
      .then((res) => {
        if (!res.ok) throw new Error("Recipe not found");
        return res.json();
      })
      .then((data) => {
        if (data.author.id !== user.id && user.role !== "ADMIN") {
          showToast("Нет прав на редактирование", "error");
          router.push("/");
          return;
        }
        setRecipeId(data.id);
        setFormData({
          title: data.title,
          description: data.description || "",
          cookingTime: data.cookingTime.toString(),
          calories: data.calories?.toString() || "",
          difficulty: data.difficulty,
          categorySlug: data.categories[0]?.slug || "breakfast",
        });
        if (data.image) setPreviewUrl(data.image);
        setIngredients(
          data.ingredients.map((i: any) => ({
            name: i.name,
            amount: i.amount,
          })),
        );
        setSteps(data.steps.map((s: any) => ({ description: s.description })));
        setFetching(false);
      })
      .catch(() => {
        showToast("Ошибка загрузки рецепта", "error");
        router.push("/");
      });
  }, [user, isLoading, resolvedParams.slug, router, showToast]);

  const handleChange = (e: any) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleIngredientChange = (
    index: number,
    field: string,
    value: string,
  ) => {
    const newIngredients = [...ingredients];
    // @ts-ignore
    newIngredients[index][field] = value;
    setIngredients(newIngredients);
  };
  const addIngredient = () =>
    setIngredients([...ingredients, { name: "", amount: "" }]);
  const removeIngredient = (index: number) =>
    setIngredients(ingredients.filter((_, i) => i !== index));

  const handleStepChange = (index: number, value: string) => {
    const newSteps = [...steps];
    newSteps[index].description = value;
    setSteps(newSteps);
  };
  const addStep = () => setSteps([...steps, { description: "" }]);
  const removeStep = (index: number) =>
    setSteps(steps.filter((_, i) => i !== index));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validIngredients = ingredients.filter((i) => i.name.trim() !== "");
    const validSteps = steps.filter((s) => s.description.trim() !== "");

    if (!formData.title.trim()) {
      showToast("Укажите название рецепта", "error");
      return;
    }

    setIsSubmitting(true);

    const formPayload = new FormData();
    formPayload.append("title", formData.title);
    formPayload.append("description", formData.description);
    formPayload.append("cookingTime", formData.cookingTime);
    formPayload.append("calories", formData.calories);
    formPayload.append("difficulty", formData.difficulty);
    formPayload.append("categorySlug", formData.categorySlug);

    formPayload.append("ingredients", JSON.stringify(validIngredients));
    formPayload.append(
      "steps",
      JSON.stringify(
        validSteps.map((s, i) => ({
          order: i + 1,
          description: s.description,
        })),
      ),
    );

    if (imageFile) {
      formPayload.append("image", imageFile);
    }

    try {
      const res = await fetch(`${API_URL}/recipes/${recipeId}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formPayload,
      });

      if (res.ok) {
        showToast("Рецепт обновлен!", "success");
        router.push(`/recipes/${resolvedParams.slug}`);
        router.refresh();
      } else {
        showToast("Ошибка при обновлении", "error");
      }
    } catch (e) {
      showToast("Проблема с сетью", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || fetching)
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-500">
        Загрузка...
      </div>
    );

  const difficultyConfig: any = {
    EASY: "Easy",
    MEDIUM: "Medium",
    HARD: "Hard",
    CHEF_LEVEL: "Pro",
  };
  const inputClass =
    "w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-500 focus:border-orange-500 focus:bg-zinc-800 outline-none transition-all";

  return (
    <div className="min-h-screen bg-zinc-950 py-10 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Редактирование
            </h1>
            <p className="text-zinc-400 text-sm">
              Внесите изменения в ваш рецепт
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href={`/recipes/${resolvedParams.slug}`}
              className="px-6 py-3 rounded-xl border border-zinc-700 text-zinc-300 font-bold hover:bg-zinc-900 transition-colors"
            >
              Отмена
            </Link>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-8 py-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold shadow-lg shadow-orange-900/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting && (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              {isSubmitting ? "Сохранение..." : "Сохранить изменения"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-8">
            <section className="bg-zinc-900/50 border border-zinc-800 p-8 rounded-3xl">
              <h2 className="text-xl font-bold text-white mb-6">
                1. Основная информация
              </h2>
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">
                    Название блюда <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className={`${inputClass} text-lg font-bold`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">
                    Краткое описание
                  </label>
                  <textarea
                    name="description"
                    rows={3}
                    value={formData.description}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">
                      Категория
                    </label>
                    <select
                      name="categorySlug"
                      value={formData.categorySlug}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="breakfast">Завтраки</option>
                      <option value="lunch">Обед</option>
                      <option value="dinner">Ужин</option>
                      <option value="dessert">Десерты</option>
                      <option value="soup">Супы</option>
                      <option value="drinks">Напитки</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">
                      Сложность
                    </label>
                    <select
                      name="difficulty"
                      value={formData.difficulty}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="EASY">Easy (Легко)</option>
                      <option value="MEDIUM">Medium (Средне)</option>
                      <option value="HARD">Hard (Сложно)</option>
                      <option value="CHEF_LEVEL">Pro Chef (Профи)</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">
                      Время (мин)
                    </label>
                    <input
                      type="number"
                      name="cookingTime"
                      value={formData.cookingTime}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">
                      Калории (ккал)
                    </label>
                    <input
                      type="number"
                      name="calories"
                      value={formData.calories}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">
                    Фотография
                  </label>
                  <div className="relative border-2 border-dashed border-zinc-700 rounded-xl hover:border-orange-500 transition-colors p-6 text-center">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="text-zinc-500">
                      <span className="text-3xl block mb-2">📸</span>
                      <span className="text-sm">Нажмите для замены</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-zinc-900/50 border border-zinc-800 p-8 rounded-3xl">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white">
                  2. Ингредиенты <span className="text-red-500">*</span>
                </h2>
                <button
                  type="button"
                  onClick={addIngredient}
                  className="text-orange-500 font-bold text-sm hover:text-orange-400 bg-orange-500/10 px-3 py-1.5 rounded-lg transition-colors"
                >
                  + Добавить
                </button>
              </div>
              <div className="space-y-3">
                {ingredients.map((ing, i) => (
                  <div key={i} className="flex gap-3 group">
                    <input
                      placeholder="Название"
                      value={ing.name}
                      onChange={(e) =>
                        handleIngredientChange(i, "name", e.target.value)
                      }
                      className={inputClass}
                    />
                    <input
                      placeholder="Кол-во"
                      value={ing.amount}
                      onChange={(e) =>
                        handleIngredientChange(i, "amount", e.target.value)
                      }
                      className={`${inputClass} w-32`}
                    />
                    <button
                      type="button"
                      onClick={() => removeIngredient(i)}
                      className="text-zinc-600 hover:text-red-500 px-2 transition-colors opacity-50 group-hover:opacity-100"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-zinc-900/50 border border-zinc-800 p-8 rounded-3xl">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white">
                  3. Процесс приготовления{" "}
                  <span className="text-red-500">*</span>
                </h2>
                <button
                  type="button"
                  onClick={addStep}
                  className="text-orange-500 font-bold text-sm hover:text-orange-400 bg-orange-500/10 px-3 py-1.5 rounded-lg transition-colors"
                >
                  + Добавить шаг
                </button>
              </div>
              <div className="space-y-4">
                {steps.map((step, i) => (
                  <div key={i} className="flex gap-4 group">
                    <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 font-bold text-xs flex-shrink-0 mt-1 ring-1 ring-zinc-700">
                      {i + 1}
                    </div>
                    <textarea
                      rows={2}
                      placeholder={`Опишите шаг ${i + 1}...`}
                      value={step.description}
                      onChange={(e) => handleStepChange(i, e.target.value)}
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() => removeStep(i)}
                      className="text-zinc-600 hover:text-red-500 self-start mt-2 px-2 transition-colors opacity-50 group-hover:opacity-100"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="lg:col-span-5 hidden lg:block">
            <div className="sticky top-28 space-y-6">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
                Предпросмотр
              </h3>

              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl">
                <div className="relative aspect-[4/3] w-full bg-zinc-800">
                  {previewUrl ? (
                    <Image
                      src={previewUrl}
                      alt="Preview"
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-zinc-600 flex-col gap-2 bg-zinc-900">
                      <span className="text-4xl opacity-50">📷</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent opacity-90" />
                  <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                    <span className="px-2 py-1 rounded text-[10px] uppercase font-bold tracking-widest border bg-white/10 text-white border-white/20 backdrop-blur-md">
                      {difficultyConfig[formData.difficulty]}
                    </span>
                    <span className="text-xs font-bold text-zinc-300 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/5 flex items-center gap-1.5">
                      ⏱ {formData.cookingTime || 0} мин
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-white mb-2 line-clamp-1">
                    {formData.title || "Название блюда"}
                  </h3>
                  <p className="text-sm text-zinc-400 line-clamp-2 mb-6 min-h-[40px] leading-relaxed">
                    {formData.description || "Описание..."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
