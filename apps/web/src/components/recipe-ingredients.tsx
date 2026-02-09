"use client";

import { useState } from "react";
import { useToast } from "@/components/toast-provider";

interface Ingredient {
  id: string;
  name: string;
  amount: string;
}

export default function RecipeIngredients({
  ingredients,
  baseServings = 2,
}: {
  ingredients: Ingredient[];
  baseServings?: number;
}) {
  const { showToast } = useToast();
  const [servings, setServings] = useState(baseServings);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

  const toggleItem = (id: string) => {
    const next = new Set(checkedItems);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setCheckedItems(next);
  };

  const updateServings = (val: string) => {
    const newServings = parseInt(val, 10);
    if (!isNaN(newServings) && newServings >= 1 && newServings <= 100) {
      setServings(newServings);
    }
  };

  const getScaledAmount = (amountStr: string) => {
    const match = amountStr.match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
    if (!match) return amountStr;

    const val = parseFloat(match[1].replace(",", "."));
    const unit = match[2];

    const scaled = (val / baseServings) * servings;
    const formatted = Number.isInteger(scaled) ? scaled : scaled.toFixed(1);

    return `${formatted} ${unit}`;
  };

  const copyToClipboard = () => {
    const text = ingredients
      .map((i) => `- ${i.name}: ${getScaledAmount(i.amount)}`)
      .join("\n");

    const header = `Список покупок для рецепта (на ${servings} порц.):\n\n`;

    navigator.clipboard.writeText(header + text);
    showToast("Список скопирован в буфер обмена!", "success");
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden group">
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-orange-500/5 rounded-full blur-3xl group-hover:bg-orange-500/10 transition-colors duration-700"></div>

      <div className="flex flex-wrap items-center justify-between mb-8 gap-4 relative z-10">
        <div className="flex items-center gap-2">
          <span className="text-orange-500 text-xl animate-pulse">●</span>
          <h3 className="text-xl font-bold text-white">Ингредиенты</h3>
        </div>

        <div className="flex items-center gap-1 bg-zinc-950 rounded-xl p-1 border border-zinc-800 shadow-inner">
          <button
            onClick={() => updateServings((servings - 1).toString())}
            disabled={servings <= 1}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white disabled:opacity-30 transition-all font-bold active:scale-90"
          >
            -
          </button>
          <div className="min-w-[4rem] px-2 flex items-center justify-center gap-1">
            <input
              type="number"
              min={1}
              max={100}
              value={servings}
              onChange={(e) => updateServings(e.target.value)}
              className="bg-transparent text-white text-sm font-bold text-center w-8 outline-none border-b border-zinc-700 focus:border-orange-500"
            />
            <span className="text-sm font-bold text-zinc-500">порц.</span>
          </div>
          <button
            onClick={() => updateServings((servings + 1).toString())}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all font-bold active:scale-90"
          >
            +
          </button>
        </div>
      </div>

      <ul className="space-y-3 relative z-10">
        {ingredients.map((ing) => {
          const isChecked = checkedItems.has(ing.id);
          const displayAmount = getScaledAmount(ing.amount);

          return (
            <li
              key={ing.id}
              onClick={() => toggleItem(ing.id)}
              className={`group/item flex justify-between items-center p-3 rounded-xl transition-all cursor-pointer select-none border border-transparent ${
                isChecked
                  ? "bg-zinc-900/50 opacity-40"
                  : "hover:bg-zinc-800/50 hover:border-zinc-800"
              }`}
            >
              <div className="flex items-center gap-4 flex-1">
                <div
                  className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-300 flex-shrink-0 ${
                    isChecked
                      ? "bg-orange-500 border-orange-500 scale-100"
                      : "border-zinc-600 bg-transparent group-hover/item:border-orange-500"
                  }`}
                >
                  {isChecked && (
                    <svg
                      className="w-3.5 h-3.5 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </div>
                <span
                  className={`text-zinc-300 font-medium transition-all ${isChecked ? "line-through text-zinc-600" : "group-hover/item:text-white"}`}
                >
                  {ing.name}
                </span>
              </div>
              <span
                className={`font-bold whitespace-nowrap px-2.5 py-1 rounded-lg text-sm transition-colors ml-2 ${
                  isChecked
                    ? "text-zinc-600 bg-transparent"
                    : "text-orange-100 bg-zinc-800 group-hover/item:bg-orange-500 group-hover/item:text-white"
                }`}
              >
                {displayAmount}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-8 pt-6 border-t border-zinc-800 relative z-10">
        <button
          onClick={copyToClipboard}
          className="w-full py-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-300 hover:border-orange-500/50 hover:text-white hover:bg-zinc-900 transition-all font-bold text-sm flex items-center justify-center gap-2 group active:scale-[0.98]"
        >
          <svg
            className="w-5 h-5 text-zinc-500 group-hover:text-orange-500 transition-colors"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
            />
          </svg>
          Скопировать список
        </button>
      </div>
    </div>
  );
}
