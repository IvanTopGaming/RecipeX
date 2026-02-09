"use client";

import { useEffect, useState } from "react";

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDanger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function ConfirmationModal({
  isOpen,
  title,
  message,
  confirmLabel = "Подтвердить",
  cancelLabel = "Отмена",
  isDanger = false,
  onConfirm,
  onCancel,
  isLoading = false,
}: ConfirmationModalProps) {
  const [show, setShow] = useState(false);
  const [isRendered, setIsRendered] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      requestAnimationFrame(() => setShow(true));
      document.body.style.overflow = "hidden";
    } else {
      setShow(false);
      document.body.style.overflow = "";
      const timer = setTimeout(() => setIsRendered(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isRendered) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center px-4 transition-all duration-300 ${show ? "opacity-100" : "opacity-0"}`}
    >
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={isLoading ? undefined : onCancel}
      />

      <div
        className={`relative bg-zinc-950 border border-zinc-800 rounded-3xl p-8 max-w-md w-full shadow-2xl transform transition-all duration-300 ${show ? "scale-100 translate-y-0" : "scale-95 translate-y-4"}`}
      >
        <div
          className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-3xl shadow-lg ${isDanger ? "bg-red-500/10 text-red-500 shadow-red-500/10" : "bg-orange-500/10 text-orange-500 shadow-orange-500/10"}`}
        >
          {isDanger ? "🚨" : "ℹ️"}
        </div>

        <h3 className="text-2xl font-black text-white mb-3">{title}</h3>
        <p className="text-zinc-400 mb-8 leading-relaxed text-sm">{message}</p>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 py-3.5 rounded-xl font-bold text-zinc-300 hover:text-white hover:bg-zinc-900 transition-colors border border-zinc-800 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex-1 py-3.5 rounded-xl font-bold text-white shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 active:scale-95 ${
              isDanger
                ? "bg-red-600 hover:bg-red-500 shadow-red-900/20"
                : "bg-orange-600 hover:bg-orange-500 shadow-orange-900/20"
            }`}
          >
            {isLoading && (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            )}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
