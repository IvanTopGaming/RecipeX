"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/components/toast-provider";
import { useRouter } from "next/navigation";
import { API_URL } from "@/lib/config";

export default function RegisterPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        login(data.access_token, data.user);
        showToast("Аккаунт успешно создан!", "success");
        router.push("/");
      } else {
        showToast(data.message || "Ошибка регистрации", "error");
      }
    } catch (err) {
      showToast("Ошибка сети", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      <div className="flex items-center justify-center px-6 py-20 bg-zinc-950 relative z-10">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <Link href="/" className="inline-block mb-8 lg:mb-12 group">
              <span className="text-3xl font-black tracking-tight text-white">
                Recipe
                <span className="text-orange-500 group-hover:text-orange-400 transition-colors">
                  X
                </span>
              </span>
            </Link>
            <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">
              Создать аккаунт
            </h1>
            <p className="text-zinc-400">
              Присоединяйтесь к сообществу из 10,000+ шеф-поваров.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">
                Ваше имя
              </label>
              <input
                type="text"
                required
                placeholder="Джейми Оливер"
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl px-4 py-4 text-white focus:border-orange-500 focus:bg-zinc-900 outline-none transition-all placeholder-zinc-600"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">
                Email
              </label>
              <input
                type="email"
                required
                placeholder="chef@example.com"
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl px-4 py-4 text-white focus:border-orange-500 focus:bg-zinc-900 outline-none transition-all placeholder-zinc-600"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">
                Пароль
              </label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="Минимум 6 символов"
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl px-4 py-4 text-white focus:border-orange-500 focus:bg-zinc-900 outline-none transition-all placeholder-zinc-600"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-orange-900/20 transition-all disabled:opacity-50 active:scale-[0.98] mt-4"
            >
              {loading ? "Создание..." : "Зарегистрироваться"}
            </button>
          </form>

          <p className="text-center text-zinc-500 text-sm">
            Уже есть аккаунт?{" "}
            <Link
              href="/login"
              className="text-white font-bold hover:text-orange-500 hover:underline transition-all"
            >
              Войти
            </Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:block relative bg-zinc-900 overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1507048331197-7d4ac70811cf?q=80&w=2070&auto=format&fit=crop"
          alt="Cooking"
          fill
          className="object-cover opacity-60"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />

        <div className="absolute bottom-0 left-0 p-16 max-w-2xl">
          <blockquote className="text-2xl font-medium text-white leading-relaxed mb-6">
            "Единственный способ сохранить здоровье — это есть то, что не
            хочешь, пить то, что не любишь, и делать то, что не нравится. Шутка.
            Просто готовьте вкусно!"
          </blockquote>
          <cite className="text-zinc-400 font-bold not-italic">
            — Марк Твен (почти)
          </cite>
        </div>
      </div>
    </div>
  );
}
