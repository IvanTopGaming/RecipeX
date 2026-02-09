import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center px-6 text-center relative overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none select-none overflow-hidden">
        <span className="text-[40vw] font-black text-white leading-none">
          404
        </span>
      </div>

      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="relative z-10 animate-in fade-in slide-in-from-bottom-10 duration-700 max-w-2xl mx-auto">
        <div className="text-9xl mb-8 flex justify-center grayscale hover:grayscale-0 transition-all duration-500 cursor-default hover:scale-110 transform">
          🥞
        </div>

        <h1 className="text-6xl md:text-8xl font-black text-white mb-6 tracking-tighter">
          Ой, пригорело!
        </h1>

        <p className="text-xl md:text-2xl text-zinc-400 mb-12 leading-relaxed font-light">
          Блюдо, которое вы ищете (или страница), было съедено или никогда не
          существовало. Но у нас есть ещё много вкусного!
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link
            href="/"
            className="w-full sm:w-auto bg-white text-zinc-950 hover:bg-zinc-200 px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-xl shadow-white/5 active:scale-95 flex items-center justify-center gap-2"
          >
            ← Вернуться на кухню
          </Link>
          <Link
            href="/recipes/create"
            className="w-full sm:w-auto bg-zinc-900 text-white hover:bg-zinc-800 border border-zinc-800 px-8 py-4 rounded-xl font-bold text-lg transition-all active:scale-95"
          >
            Создать свой рецепт
          </Link>
        </div>
      </div>
    </div>
  );
}
