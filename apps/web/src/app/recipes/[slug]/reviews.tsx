"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast-provider";
import { useAuth } from "@/context/auth-context";
import ConfirmationModal from "@/components/confirmation-modal";
import { API_URL } from "@/lib/config";

interface Review {
  id: string;
  rating: number;
  text: string;
  createdAt: string;
  userId: string;
  user: {
    name: string;
    avatar: string | null;
  };
}

export default function ReviewsSection({
  slug,
  initialReviews,
}: {
  slug: string;
  initialReviews: Review[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const { token, user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editRating, setEditRating] = useState(0);

  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user || !token) {
      showToast("Необходимо войти в аккаунт", "error");
      router.push("/login");
      return;
    }

    if (rating === 0) {
      showToast("Пожалуйста, поставьте оценку", "error");
      return;
    }
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/recipes/${slug}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating, text }),
      });

      if (res.ok) {
        const newReview = await res.json();
        setReviews([newReview, ...reviews]);
        setText("");
        setRating(0);
        showToast("Спасибо за ваш отзыв!", "success");
        router.refresh();
      } else {
        const data = await res.json();
        showToast(data.message || "Ошибка при отправке", "error");
      }
    } catch (e) {
      showToast("Проблема с соединением", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch(`${API_URL}/recipes/reviews/${deleteId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setReviews(reviews.filter((r) => r.id !== deleteId));
        showToast("Отзыв удален", "success");
      } else {
        showToast("Ошибка при удалении", "error");
      }
    } catch (e) {
      showToast("Ошибка сети", "error");
    } finally {
      setDeleteId(null);
    }
  };

  const startEdit = (review: Review) => {
    setEditingId(review.id);
    setEditText(review.text);
    setEditRating(review.rating);
  };

  const handleUpdate = async () => {
    if (!editingId) return;
    try {
      const res = await fetch(`${API_URL}/recipes/reviews/${editingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: editText, rating: editRating }),
      });
      if (res.ok) {
        const updated = await res.json();
        setReviews(reviews.map((r) => (r.id === editingId ? updated : r)));
        setEditingId(null);
        showToast("Отзыв обновлен", "success");
      } else {
        showToast("Ошибка обновления", "error");
      }
    } catch (e) {
      showToast("Ошибка сети", "error");
    }
  };

  return (
    <div className="mt-16 border-t border-zinc-800 pt-16" id="reviews">
      <div className="flex items-center justify-between mb-10">
        <h2 className="text-3xl font-bold text-white">
          Отзывы{" "}
          <span className="text-zinc-500 text-xl font-medium ml-2">
            {reviews.length}
          </span>
        </h2>
        <div className="flex items-center gap-3 bg-zinc-900 px-4 py-2 rounded-xl border border-zinc-800">
          <span className="text-3xl font-black text-orange-500">
            {reviews.length > 0
              ? (
                  reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
                ).toFixed(1)
              : "0.0"}
          </span>
          <div className="flex flex-col leading-none">
            <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">
              Средняя
            </span>
            <span className="text-xs font-bold text-white">Оценка</span>
          </div>
        </div>
      </div>

      {user ? (
        <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-8 rounded-3xl border border-zinc-800 mb-12 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[100px] pointer-events-none"></div>
          <h3 className="text-lg font-bold text-white mb-6 relative z-10 flex items-center gap-2">
            <span>👋</span> Оставьте отзыв как{" "}
            <span className="text-orange-500">{user.name}</span>
          </h3>

          <div className="flex items-center mb-6 space-x-2 relative z-10">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={`text-4xl transition-all transform hover:scale-110 active:scale-95 duration-200 ${star <= (hover || rating) ? "text-orange-500 drop-shadow-[0_0_10px_rgba(249,115,22,0.5)]" : "text-zinc-700"}`}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(rating)}
              >
                ★
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="relative z-10">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full bg-zinc-950/50 border border-zinc-700 rounded-2xl p-5 text-white placeholder-zinc-500 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all resize-none text-base min-h-[120px]"
              placeholder="Расскажите, как прошло приготовление..."
            />
            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                disabled={submitting || rating === 0}
                className="bg-white text-zinc-950 hover:bg-zinc-200 px-8 py-3 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-white/5 hover:shadow-white/10 active:scale-95"
              >
                {submitting ? "Отправка..." : "Опубликовать отзыв"}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="bg-zinc-900/30 border border-dashed border-zinc-800 rounded-3xl p-10 text-center mb-12">
          <div className="text-4xl mb-4">🔐</div>
          <h3 className="text-xl font-bold text-white mb-2">
            Хотите поделиться мнением?
          </h3>
          <div className="flex justify-center gap-4 mt-6">
            <Link
              href="/login"
              className="bg-orange-600 text-white hover:bg-orange-500 px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-orange-900/20"
            >
              Войти
            </Link>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {reviews.map((review) => {
          const isOwner = user?.id === review.userId;
          const isEditing = editingId === review.id;

          return (
            <div
              key={review.id}
              className="flex gap-6 p-6 rounded-3xl border border-zinc-800/50 bg-zinc-900/30"
            >
              <div className="flex-shrink-0">
                <div className="w-12 h-12 relative rounded-full overflow-hidden bg-zinc-800 ring-2 ring-zinc-800">
                  {review.user.avatar ? (
                    <Image
                      src={review.user.avatar}
                      alt={review.user.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-500 font-bold bg-zinc-800">
                      {review.user.name[0]}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex flex-col">
                    <h4 className="font-bold text-white text-base flex items-center gap-2">
                      {review.user.name}
                      {isOwner && (
                        <span className="text-[10px] bg-zinc-800 px-2 rounded text-zinc-400">
                          Вы
                        </span>
                      )}
                    </h4>
                    <span className="text-xs text-zinc-500 mt-0.5">
                      {new Date(review.createdAt).toLocaleDateString("ru-RU")}
                    </span>
                  </div>
                  {isEditing ? (
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setEditRating(star)}
                          className={`text-lg ${star <= editRating ? "text-orange-500" : "text-zinc-700"}`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex text-orange-500 text-sm bg-orange-500/10 px-2 py-1 rounded-lg border border-orange-500/10">
                      {[...Array(5)].map((_, i) => (
                        <span key={i}>{i < review.rating ? "★" : "☆"}</span>
                      ))}
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="mt-2">
                    <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-xl p-3 text-white text-sm focus:border-orange-500 outline-none"
                    />
                    <div className="flex justify-end gap-2 mt-2">
                      <button
                        onClick={() => setEditingId(null)}
                        className="text-xs font-bold text-zinc-500 hover:text-white"
                      >
                        Отмена
                      </button>
                      <button
                        onClick={handleUpdate}
                        className="text-xs font-bold bg-green-600 text-white px-3 py-1.5 rounded-lg"
                      >
                        Сохранить
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-zinc-300 text-sm leading-relaxed mt-3 whitespace-pre-wrap">
                      {review.text}
                    </p>
                    {isOwner && (
                      <div className="flex gap-3 mt-3">
                        <button
                          onClick={() => startEdit(review)}
                          className="text-xs font-bold text-zinc-500 hover:text-white transition-colors"
                        >
                          Редактировать
                        </button>
                        <button
                          onClick={() => setDeleteId(review.id)}
                          className="text-xs font-bold text-zinc-500 hover:text-red-500 transition-colors"
                        >
                          Удалить
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmationModal
        isOpen={!!deleteId}
        title="Удалить отзыв?"
        message="Вы уверены, что хотите удалить свой отзыв? Это действие нельзя отменить."
        confirmLabel="Удалить"
        isDanger={true}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
