"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/components/toast-provider";
import { useRouter } from "next/navigation";
import { API_URL } from "@/lib/config";

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        login(data.access_token, data.user);
        showToast(`С возвращением, ${data.user.name}!`, "success");
        router.push("/");
      } else {
        showToast(data.message || "Неверный email или пароль", "error");
      }
    } catch (err) {
      showToast("Ошибка подключения к серверу", "error");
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
              С возвращением!
            </h1>
            <p className="text-zinc-400">
              Введите свои данные для входа в кулинарное пространство.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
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
              <div className="flex justify-between items-center ml-1">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
                  Пароль
                </label>
                <button
                  type="button"
                  className="text-xs text-orange-500 hover:text-orange-400 font-bold transition-colors"
                >
                  Забыли?
                </button>
              </div>
              <input
                type="password"
                required
                placeholder="••••••••"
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
              className="w-full bg-white text-zinc-950 hover:bg-zinc-200 font-bold py-4 rounded-xl shadow-lg shadow-white/5 transition-all disabled:opacity-50 active:scale-[0.98] mt-4"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin"></span>
                  Вход...
                </span>
              ) : (
                "Войти в аккаунт"
              )}
            </button>
          </form>

          <p className="text-center text-zinc-500 text-sm">
            Нет аккаунта?{" "}
            <Link
              href="/register"
              className="text-orange-500 font-bold hover:text-orange-400 hover:underline transition-all"
            >
              Создать бесплатно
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
            "Кулинария — это как любовь. Либо нужно окунуться в неё с головой,
            либо вообще не погружаться."
          </blockquote>
          <cite className="text-zinc-400 font-bold not-italic">
            — Харриет Ван Хорн
          </cite>
        </div>
      </div>
    </div>
  );
}
