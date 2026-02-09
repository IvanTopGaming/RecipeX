"use client";

import { useToast } from "./toast-provider";

export default function ShareButton() {
  const { showToast } = useToast();

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    showToast("Ссылка скопирована в буфер обмена", "success");
  };

  return (
    <button
      onClick={handleShare}
      className="flex items-center justify-center w-11 h-11 rounded-full backdrop-blur-md bg-black/40 text-white border border-white/10 hover:bg-white/20 hover:border-white/30 transition-all duration-300 active:scale-95 group shadow-lg shadow-black/20"
      title="Поделиться"
    >
      <svg
        className="w-5 h-5 text-zinc-200 group-hover:text-white transition-colors"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
        />
      </svg>
    </button>
  );
}
