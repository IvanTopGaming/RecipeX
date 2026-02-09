"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/components/toast-provider";
import Image from "next/image";
import ConfirmationModal from "@/components/confirmation-modal";
import StyledSelect from "@/components/styled-select";
import { API_URL } from "@/lib/config";

interface UserData {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN" | "MODERATOR";
  avatar: string | null;
  createdAt: string;
  _count: {
    recipes: number;
    reviews: number;
  };
}

export default function AdminDashboard() {
  const { user: currentUser, token, isLoading, logout } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();

  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<UserData[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [userToDelete, setUserToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingRole, setUpdatingRole] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && (!currentUser || currentUser.role !== "ADMIN")) {
      router.push("/");
      return;
    }

    if (currentUser && currentUser.role === "ADMIN" && token) {
      fetchData();
    }
  }, [currentUser, isLoading, token, router]);

  const fetchData = async () => {
    try {
      const [usersRes, statsRes] = await Promise.all([
        fetch(`${API_URL}/users`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/users/admin/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (usersRes.status === 401 || statsRes.status === 401) {
        logout();
        return;
      }

      if (usersRes.ok && statsRes.ok) {
        setUsers(await usersRes.json());
        setStats(await statsRes.json());
      } else {
        showToast("Ошибка загрузки данных", "error");
      }
    } catch (e) {
      showToast("Ошибка соединения", "error");
    } finally {
      setLoadingData(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`${API_URL}/users/${userToDelete}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setUsers(users.filter((u) => u.id !== userToDelete));
        showToast("Пользователь забанен навсегда", "success");
        fetchData();
      } else {
        showToast("Ошибка при удалении", "error");
      }
    } catch (e) {
      showToast("Ошибка сети", "error");
    } finally {
      setIsDeleting(false);
      setUserToDelete(null);
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    setUpdatingRole(userId);
    try {
      const res = await fetch(`${API_URL}/users/${userId}/role`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole }),
      });

      if (res.ok) {
        setUsers(
          users.map((u) =>
            u.id === userId ? { ...u, role: newRole as any } : u,
          ),
        );
        showToast(`Роль пользователя обновлена`, "success");
      } else {
        showToast("Не удалось обновить роль", "error");
      }
    } catch (e) {
      showToast("Ошибка сети", "error");
    } finally {
      setUpdatingRole(null);
    }
  };

  if (isLoading || loadingData) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center text-zinc-500 gap-4">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="font-bold text-sm tracking-widest uppercase animate-pulse">
          Загрузка Админ-панели...
        </p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-4xl font-black text-white tracking-tight flex items-center gap-3">
              <span className="text-orange-500">🛡️</span> Админ-панель
            </h1>
            <p className="text-zinc-500 mt-2 font-medium">
              Управление доступом и контентом
            </p>
          </div>
          <button
            onClick={fetchData}
            className="p-3 rounded-full bg-zinc-900 border border-zinc-800 hover:text-white text-zinc-500 hover:bg-zinc-800 transition-all active:scale-90"
            title="Обновить данные"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </button>
        </div>

        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 animate-in slide-in-from-bottom-4 duration-500">
            <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 p-8 rounded-3xl relative overflow-hidden group hover:border-zinc-700 transition-all">
              <div className="absolute -top-4 -right-4 w-32 h-32 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
              <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2">
                Пользователей
              </p>
              <p className="text-5xl font-black text-white tracking-tighter group-hover:scale-105 transition-transform">
                {stats.users}
              </p>
            </div>
            <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 p-8 rounded-3xl relative overflow-hidden group hover:border-orange-500/50 transition-all">
              <div className="absolute -top-4 -right-4 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>
              <p className="text-orange-500/80 text-xs font-bold uppercase tracking-widest mb-2">
                Рецептов
              </p>
              <p className="text-5xl font-black text-white tracking-tighter group-hover:scale-105 transition-transform">
                {stats.recipes}
              </p>
            </div>
            <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 p-8 rounded-3xl relative overflow-hidden group hover:border-blue-500/50 transition-all">
              <div className="absolute -top-4 -right-4 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
              <p className="text-blue-500/80 text-xs font-bold uppercase tracking-widest mb-2">
                Отзывов
              </p>
              <p className="text-5xl font-black text-white tracking-tighter group-hover:scale-105 transition-transform">
                {stats.reviews}
              </p>
            </div>
          </div>
        )}

        <div className="bg-zinc-900/40 border border-zinc-800 rounded-3xl overflow-hidden backdrop-blur-sm shadow-2xl">
          <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              Все пользователи{" "}
              <span className="bg-zinc-800 text-zinc-400 text-xs px-2 py-0.5 rounded-md border border-zinc-700">
                {users.length}
              </span>
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-zinc-900/50 text-xs uppercase font-bold text-zinc-500">
                <tr>
                  <th className="px-6 py-5">Профиль</th>
                  <th className="px-6 py-5 w-48">Роль</th>
                  <th className="px-6 py-5">Активность</th>
                  <th className="px-6 py-5">Дата регистрации</th>
                  <th className="px-6 py-5 text-right">Управление</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                {users.map((u) => (
                  <tr
                    key={u.id}
                    className="hover:bg-zinc-900/60 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 relative rounded-full overflow-hidden bg-zinc-800 ring-2 ring-zinc-800 group-hover:ring-orange-500/50 transition-all">
                          {u.avatar ? (
                            <Image
                              src={u.avatar}
                              alt=""
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-zinc-500 font-bold bg-zinc-800">
                              {u.name[0]}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-white text-sm">
                            {u.name}
                          </p>
                          <p className="text-zinc-500 text-xs font-mono">
                            {u.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {u.id === currentUser?.id ? (
                        <div className="py-2 pl-3 pr-4 border border-orange-500 bg-orange-500/10 text-orange-500 rounded-xl text-xs font-bold uppercase tracking-wider text-center">
                          ВЫ (АДМИН)
                        </div>
                      ) : (
                        <div className="w-40 relative">
                          {updatingRole === u.id && (
                            <div className="absolute -right-6 top-2 w-3 h-3 border-2 border-zinc-500 border-t-transparent rounded-full animate-spin pointer-events-none z-10"></div>
                          )}
                          <StyledSelect
                            variant="admin"
                            colorStatus={u.role}
                            disabled={updatingRole === u.id}
                            value={u.role}
                            onChange={(val) => handleRoleChange(u.id, val)}
                            options={[
                              { label: "Пользователь", value: "USER" },
                              { label: "Модератор", value: "MODERATOR" },
                              { label: "Администратор", value: "ADMIN" },
                            ]}
                          />
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-4 text-xs font-medium">
                        <span className="text-zinc-400 flex items-center gap-1.5 bg-zinc-950/50 px-2 py-1 rounded border border-zinc-800/50">
                          🍳 {u._count.recipes}
                        </span>
                        <span className="text-zinc-400 flex items-center gap-1.5 bg-zinc-950/50 px-2 py-1 rounded border border-zinc-800/50">
                          💬 {u._count.reviews}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-zinc-500 text-xs font-mono">
                      {new Date(u.createdAt).toLocaleDateString("ru-RU")}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {u.id !== currentUser?.id && (
                        <button
                          onClick={() => setUserToDelete(u.id)}
                          className="group/btn relative px-4 py-2 rounded-lg bg-zinc-900 hover:bg-red-500/10 text-zinc-400 hover:text-red-500 transition-all border border-zinc-800 hover:border-red-500/20 active:scale-95"
                          title="Забанить навсегда и удалить данные"
                        >
                          <span className="text-[10px] font-black uppercase tracking-widest">
                            BAN
                          </span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={!!userToDelete}
        title="Забанить пользователя?"
        message="Пользователь и ВСЕ его рецепты и отзывы будут удалены безвозвратно. Вы уверены, что хотите провести эту процедуру?"
        confirmLabel="В бан (навсегда)"
        cancelLabel="Отмена"
        isDanger={true}
        isLoading={isDeleting}
        onConfirm={handleDeleteUser}
        onCancel={() => setUserToDelete(null)}
      />
    </main>
  );
}
