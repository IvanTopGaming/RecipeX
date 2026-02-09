"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useAuth } from "@/context/auth-context";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (path: string) => pathname === path;

  return (
    <nav
      className={`fixed top-0 z-50 w-full transition-all duration-500 border-b ${
        scrolled
          ? "border-zinc-800 bg-zinc-950/80 backdrop-blur-xl py-3 shadow-2xl shadow-black/50"
          : "border-transparent bg-transparent py-6"
      }`}
    >
      <div className="mx-auto flex h-12 max-w-7xl items-center justify-between px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 group z-50 relative">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-lg shadow-orange-900/20 group-hover:rotate-12 transition-transform duration-300">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
              />
            </svg>
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-white">
            Recipe<span className="text-orange-500">X</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1 bg-zinc-900/80 p-1.5 rounded-full border border-white/5 backdrop-blur-md shadow-xl">
          <Link
            href="/"
            className={`px-6 py-2 rounded-full text-sm font-bold transition-all duration-300 ${isActive("/") ? "bg-zinc-800 text-white shadow-lg" : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"}`}
          >
            Главная
          </Link>
          <Link
            href="/favorites"
            className={`px-6 py-2 rounded-full text-sm font-bold transition-all duration-300 ${isActive("/favorites") ? "bg-zinc-800 text-white shadow-lg" : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"}`}
          >
            Избранное
          </Link>
          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className={`px-6 py-2 rounded-full text-sm font-bold transition-all duration-300 ${isActive("/admin") ? "bg-red-600 text-white shadow-lg" : "text-red-400 hover:text-white hover:bg-red-500/20"}`}
            >
              Админ-панель
            </Link>
          )}
        </div>

        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4 animate-in fade-in slide-in-from-right-4 duration-500">
              <Link
                href="/recipes/create"
                className="group rounded-full bg-white px-5 py-2.5 text-sm font-bold text-zinc-950 hover:bg-zinc-200 transition-all flex items-center gap-2 shadow-lg shadow-white/5 active:scale-95"
              >
                <span className="bg-zinc-950 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs group-hover:rotate-90 transition-transform duration-300">
                  +
                </span>
                Рецепт
              </Link>

              <div className="group relative py-2">
                <Link
                  href="/profile"
                  className="relative w-11 h-11 rounded-full overflow-hidden border-2 border-zinc-800 group-hover:border-orange-500 transition-all block ring-2 ring-transparent group-hover:ring-orange-500/20"
                >
                  <Image
                    src={user.avatar}
                    alt={user.name}
                    fill
                    className="object-cover"
                  />
                </Link>

                <div className="absolute right-0 top-full pt-2 w-56 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0">
                  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden">
                    <div className="p-4 border-b border-zinc-800 bg-zinc-800/50">
                      <p className="text-white font-bold truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-zinc-500 truncate">
                        {user.email}
                      </p>
                    </div>
                    <div className="p-2">
                      <Link
                        href="/profile"
                        className="block px-3 py-2 rounded-xl hover:bg-zinc-800 text-sm font-bold text-white transition-colors"
                      >
                        Мой профиль
                      </Link>
                      <button
                        onClick={logout}
                        className="block w-full text-left px-3 py-2 rounded-xl hover:bg-red-500/10 hover:text-red-500 text-sm font-bold text-zinc-400 transition-colors"
                      >
                        Выйти
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link
                href="/login"
                className="text-sm font-bold text-white hover:text-orange-500 transition-colors"
              >
                Войти
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-gradient-to-r from-orange-600 to-red-600 px-6 py-2.5 text-sm font-bold text-white hover:brightness-110 shadow-lg shadow-orange-900/20 transition-all active:scale-95"
              >
                Регистрация
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
