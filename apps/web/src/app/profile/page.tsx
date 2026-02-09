"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import RecipeCard from "@/components/recipe-card";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/components/toast-provider";
import { API_URL } from "@/lib/config";

export default function ProfilePage() {
  const {
    token,
    user: authUser,
    updateUser,
    logout,
    isLoading: authLoading,
  } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [profileData, setProfileData] = useState<any>(null);
  const [favoriteRecipes, setFavoriteRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"my" | "favorites" | "settings">(
    "my",
  );

  const [settingsForm, setSettingsForm] = useState({ name: "", avatar: "" });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    if (!token) {
      setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      try {
        const resProfile = await fetch(`${API_URL}/recipes/profile/me`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });

        if (resProfile.status === 401) {
          logout();
          showToast("Сессия истекла, войдите снова", "info");
          return;
        }

        const resFavs = await fetch(`${API_URL}/recipes/favorites/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (resProfile.ok) {
          const data = await resProfile.json();
          setProfileData(data);
          setSettingsForm({
            name: data.user.name,
            avatar: data.user.avatar || "",
          });
        }
        if (resFavs.ok) {
          const data = await resFavs.json();
          setFavoriteRecipes(data);
        }
      } catch (e) {
        console.error(e);
        showToast("Ошибка соединения с сервером", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token, authLoading, logout, showToast]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch(`${API_URL}/users/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settingsForm),
      });

      if (res.ok) {
        const updatedUser = await res.json();
        updateUser(updatedUser);
        showToast("Профиль успешно обновлен", "success");
      } else {
        showToast("Ошибка при обновлении", "error");
      }
    } catch (e) {
      showToast("Ошибка сети", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const generateAvatar = () => {
    const randomStr = Math.random().toString(36).substring(7);
    setSettingsForm({
      ...settingsForm,
      avatar: `https://api.dicebear.com/9.x/adventurer/png?seed=${randomStr}`,
    });
  };

  if (authLoading || (token && loading)) {
    return (
      <div className="min-h-screen bg-zinc-950 pt-32 px-6">
        <div className="max-w-7xl mx-auto animate-pulse">
          <div className="flex gap-8 mb-12">
            <div className="w-40 h-40 bg-zinc-900 rounded-full"></div>
            <div className="space-y-4 pt-4">
              <div className="h-8 w-64 bg-zinc-900 rounded-xl"></div>
              <div className="h-4 w-48 bg-zinc-900 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!token || !profileData) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center text-center p-6">
        <div className="w-24 h-24 bg-zinc-900/50 rounded-full flex items-center justify-center mb-6 text-4xl border border-zinc-800">
          🔒
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">Доступ ограничен</h2>
        <p className="text-zinc-500 mb-8 max-w-md">
          Эта страница доступна только авторизованным шеф-поварам.
        </p>
        <div className="flex gap-4">
          <Link
            href="/login"
            className="px-8 py-3 bg-orange-600 hover:bg-orange-500 text-white rounded-xl font-bold transition-all"
          >
            Войти
          </Link>
        </div>
      </div>
    );
  }

  const { user, stats, recipes } = profileData;

  return (
    <main className="min-h-screen bg-zinc-950 pb-20">
      <div className="relative h-80 bg-zinc-900 border-b border-zinc-800 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-orange-900/20 to-red-900/10" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white/5 via-transparent to-transparent opacity-50" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 -mt-40 relative z-10">
        <div className="flex flex-col md:flex-row items-end gap-8 mb-12">
          <div className="relative w-48 h-48 rounded-full border-[6px] border-zinc-950 bg-zinc-800 overflow-hidden shadow-2xl group">
            {settingsForm.avatar ? (
              <Image
                src={settingsForm.avatar}
                alt={user.name}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-6xl">
                👨‍🍳
              </div>
            )}
            {activeTab === "settings" && (
              <div
                className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                onClick={() => document.getElementById("avatar-input")?.focus()}
              >
                <span className="text-white text-xs font-bold uppercase tracking-wider">
                  Изменить
                </span>
              </div>
            )}
          </div>
          <div className="flex-1 pb-6">
            <h1 className="text-5xl font-black text-white mb-2 tracking-tight">
              {user.name}
            </h1>
            <p className="text-zinc-400 text-lg font-medium">{user.email}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <span className="px-4 py-1.5 rounded-full bg-zinc-900 text-zinc-400 text-xs font-bold border border-zinc-800 flex items-center gap-1.5">
                Verified Chef{" "}
                <span className="text-blue-500 text-[10px]">●</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-2 p-1 bg-zinc-900/50 rounded-xl border border-zinc-800 w-fit mb-8 backdrop-blur-sm">
          <button
            onClick={() => setActiveTab("my")}
            className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === "my" ? "bg-zinc-800 text-white shadow" : "text-zinc-400 hover:text-white"}`}
          >
            Мои рецепты{" "}
            <span className="ml-2 bg-zinc-950 px-2 py-0.5 rounded text-[10px] text-zinc-500">
              {recipes.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab("favorites")}
            className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === "favorites" ? "bg-zinc-800 text-white shadow" : "text-zinc-400 hover:text-white"}`}
          >
            Избранное{" "}
            <span className="ml-2 bg-zinc-950 px-2 py-0.5 rounded text-[10px] text-zinc-500">
              {favoriteRecipes.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === "settings" ? "bg-zinc-800 text-white shadow" : "text-zinc-400 hover:text-white"}`}
          >
            Настройки
          </button>
        </div>

        <div>
          {activeTab === "my" &&
            (recipes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-32 border border-dashed border-zinc-800 rounded-[3rem] bg-zinc-900/20">
                <div className="text-4xl mb-4 opacity-50">🍳</div>
                <p className="text-xl font-bold text-white mb-2">
                  Здесь пока тихо
                </p>
                <Link
                  href="/recipes/create"
                  className="text-orange-500 hover:text-orange-400 font-bold mt-2"
                >
                  Создать первый рецепт →
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {recipes.map((recipe: any) => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            ))}

          {activeTab === "favorites" &&
            (favoriteRecipes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-32 border border-dashed border-zinc-800 rounded-[3rem] bg-zinc-900/20">
                <div className="text-4xl mb-4 opacity-50">❤️</div>
                <p className="text-xl font-bold text-white mb-2">
                  Избранное пусто
                </p>
                <p className="text-zinc-500 text-sm">
                  Добавляйте понравившиеся рецепты, чтобы они появились здесь.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {favoriteRecipes.map((recipe: any) => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            ))}

          {activeTab === "settings" && (
            <div className="max-w-4xl mx-auto">
              <form
                onSubmit={handleSaveSettings}
                className="bg-zinc-900/30 border border-zinc-800 rounded-3xl p-8 backdrop-blur-sm"
              >
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-xl font-bold text-white">
                      Редактирование профиля
                    </h3>
                    <p className="text-sm text-zinc-500">
                      Управляйте своими личными данными
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">
                        Отображаемое имя
                      </label>
                      <input
                        type="text"
                        value={settingsForm.name}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            name: e.target.value,
                          })
                        }
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:border-orange-500 outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">
                        Email (нельзя изменить)
                      </label>
                      <input
                        type="text"
                        value={user.email}
                        readOnly
                        className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-500 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">
                      Аватар
                    </label>
                    <div className="flex gap-3">
                      <input
                        id="avatar-input"
                        type="text"
                        placeholder="Ссылка на изображение (https://...)"
                        value={settingsForm.avatar}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            avatar: e.target.value,
                          })
                        }
                        className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:border-orange-500 outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={generateAvatar}
                        className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-3 rounded-xl font-bold text-sm transition-colors border border-zinc-700"
                        title="Сгенерировать случайный аватар"
                      >
                        🎲
                      </button>
                    </div>
                    <p className="text-xs text-zinc-600 mt-2">
                      Вставьте прямую ссылку на изображение или нажмите кубик
                      для генерации случайного стиля.
                    </p>
                  </div>

                  <div className="pt-6 border-t border-zinc-800 flex justify-end">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="bg-white text-zinc-950 hover:bg-zinc-200 px-8 py-3 rounded-xl font-bold transition-all disabled:opacity-50 shadow-lg shadow-white/5 active:scale-95 flex items-center gap-2"
                    >
                      {isSaving ? "Сохранение..." : "Сохранить изменения"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
