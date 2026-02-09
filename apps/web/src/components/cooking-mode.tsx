"use client";

import { useState, useEffect, useRef } from "react";

interface Step {
  id: string;
  order: number;
  description: string;
}

interface Ingredient {
  name: string;
  amount: string;
}

function Timer() {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [inputVal, setInputVal] = useState(5);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const startTimer = () => {
    if (time === 0) setTime(inputVal * 60);
    setIsRunning(true);
  };

  const pauseTimer = () => setIsRunning(false);

  const resetTimer = () => {
    setIsRunning(false);
    setTime(0);
  };

  useEffect(() => {
    if (isRunning && time > 0) {
      intervalRef.current = setInterval(() => {
        setTime((prev) => prev - 1);
      }, 1000);
    } else if (time === 0) {
      setIsRunning(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, time]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="bg-zinc-800/50 rounded-2xl p-4 border border-zinc-700 mt-6">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
          ⏱ Таймер
        </span>
        {time > 0 && isRunning && (
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
        )}
      </div>

      {time === 0 && !isRunning ? (
        <div className="flex gap-2">
          <input
            type="number"
            min="1"
            max="180"
            value={inputVal}
            onChange={(e) => setInputVal(Number(e.target.value))}
            className="w-16 bg-zinc-900 border border-zinc-700 rounded-lg px-2 text-white text-center font-bold outline-none focus:border-orange-500 transition-colors"
          />
          <span className="text-zinc-500 py-2 text-sm font-bold">мин.</span>
          <button
            onClick={startTimer}
            className="ml-auto bg-white text-black px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-zinc-200"
          >
            Старт
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <span
            className={`text-3xl font-mono font-bold ${time < 10 ? "text-red-500 animate-pulse" : "text-white"}`}
          >
            {formatTime(time)}
          </span>
          <div className="flex gap-2">
            {isRunning ? (
              <button
                onClick={pauseTimer}
                className="bg-zinc-700 text-white px-3 py-1.5 rounded-lg text-sm font-bold hover:bg-zinc-600"
              >
                Пауза
              </button>
            ) : (
              <button
                onClick={() => setIsRunning(true)}
                className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm font-bold hover:bg-green-500"
              >
                Продолжить
              </button>
            )}
            <button
              onClick={resetTimer}
              className="text-zinc-500 hover:text-white px-2"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CookingMode({
  steps,
  ingredients,
  baseServings = 2,
}: {
  steps: Step[];
  ingredients: Ingredient[];
  baseServings?: number;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [servings, setServings] = useState(baseServings);

  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  useEffect(() => {
    let wakeLock: any = null;

    const requestWakeLock = async () => {
      if (isOpen && "wakeLock" in navigator) {
        try {
          // @ts-ignore
          wakeLock = await navigator.wakeLock.request("screen");
        } catch (err) {
          console.error("Wake Lock error:", err);
        }
      }
    };

    requestWakeLock();

    return () => {
      if (wakeLock) wakeLock.release();
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        if (currentStep < steps.length - 1) setCurrentStep((prev) => prev + 1);
      }
      if (e.key === "ArrowLeft") {
        if (currentStep > 0) setCurrentStep((prev) => prev - 1);
      }
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, currentStep, steps.length]);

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

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-white py-5 rounded-2xl font-bold text-xl shadow-xl shadow-orange-900/20 hover:shadow-orange-900/40 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-3 border border-orange-500/20"
      >
        <span className="text-2xl">👨‍🍳</span>
        Запустить режим готовки
      </button>
    );
  }

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="fixed inset-0 z-[9000] bg-zinc-950 flex flex-col animate-in fade-in duration-300">
      <header className="flex h-20 shrink-0 items-center justify-end border-b border-white/5 bg-zinc-950/90 px-6 backdrop-blur-xl z-20">
        <div className="flex flex-col items-end">
          <div className="mb-1 flex items-center gap-3">
            <span className="text-lg font-bold text-white">
              Шаг {currentStep + 1}{" "}
              <span className="text-sm font-normal text-zinc-500">
                из {steps.length}
              </span>
            </span>
          </div>
          <div className="h-1.5 w-32 overflow-hidden rounded-full bg-zinc-800 md:w-64">
            <div
              className="h-full bg-gradient-to-r from-orange-500 to-red-500 shadow-[0_0_10px_rgba(249,115,22,0.5)] transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </header>

      <div className="relative flex h-full min-h-0 flex-1 flex-col md:flex-row">
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-6 left-6 z-30 group flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-zinc-400 transition-all hover:border-red-500/50 hover:bg-red-500/10 hover:text-white"
          title="Выйти (Esc)"
        >
          <svg
            className="h-5 w-5 text-zinc-500 transition-colors group-hover:text-red-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          <span className="hidden font-bold sm:inline text-sm">Выйти</span>
        </button>

        <div className="relative flex flex-1 items-center justify-center overflow-y-auto p-8 md:p-16 custom-scrollbar">
          <div className="w-full max-w-3xl">
            <h2 className="animate-in slide-in-from-right-4 duration-300 key={currentStep} min-h-[150px] text-3xl font-medium leading-tight text-white selection:bg-orange-500/40 md:text-5xl lg:text-6xl">
              {steps[currentStep].description}
            </h2>
            <div className="max-w-xs">
              <Timer />
            </div>
          </div>
        </div>

        <div className="hidden w-96 flex-col overflow-y-auto border-l border-white/5 bg-zinc-900/30 p-8 pt-10 backdrop-blur-sm md:flex">
          <div className="sticky top-0 mb-6 flex items-center justify-between bg-transparent py-2">
            <h3 className="flex items-center gap-2 text-lg font-bold text-white">
              <span className="text-xl text-orange-500">🥕</span> Ингредиенты
            </h3>

            <div className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950/50 p-1">
              <button
                onClick={() => updateServings((servings - 1).toString())}
                className="h-6 w-6 font-bold text-zinc-500 hover:text-white flex items-center justify-center"
              >
                -
              </button>
              <span className="px-1 text-xs font-bold text-white">
                {servings}
              </span>
              <button
                onClick={() => updateServings((servings + 1).toString())}
                className="h-6 w-6 font-bold text-zinc-500 hover:text-white flex items-center justify-center"
              >
                +
              </button>
            </div>
          </div>

          <ul className="space-y-4">
            {ingredients.map((ing, i) => (
              <li
                key={i}
                className="flex items-start justify-between border-b border-zinc-800/50 pb-3 text-sm last:border-0"
              >
                <span className="font-medium text-zinc-300">{ing.name}</span>
                <span className="whitespace-nowrap rounded bg-zinc-900 px-2 py-0.5 text-xs font-bold font-mono text-zinc-500">
                  {getScaledAmount(ing.amount)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <footer className="absolute bottom-0 z-20 flex w-full gap-4 border-t border-white/5 bg-zinc-950/90 p-6 backdrop-blur-xl">
        <button
          disabled={currentStep === 0}
          onClick={() => setCurrentStep((prev) => prev - 1)}
          className="group flex-1 rounded-xl border border-zinc-800 bg-zinc-900 py-4 text-lg font-bold text-zinc-400 transition-all hover:bg-zinc-800 hover:text-white disabled:opacity-30 disabled:hover:bg-zinc-900"
        >
          <span className="inline-block transition-transform group-hover:-translate-x-1">
            ←
          </span>{" "}
          Назад
        </button>

        {currentStep === steps.length - 1 ? (
          <button
            onClick={() => setIsOpen(false)}
            className="flex-[3] rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 py-4 text-lg font-bold text-white shadow-lg shadow-green-900/20 transition-all active:scale-[0.99] hover:from-green-500 hover:to-emerald-500"
          >
            Завершить готовку 🎉
          </button>
        ) : (
          <button
            onClick={() => setCurrentStep((prev) => prev + 1)}
            className="group flex flex-[3] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 py-4 text-lg font-bold text-white shadow-lg shadow-orange-900/20 transition-all active:scale-[0.99] hover:from-orange-500 hover:to-red-500"
          >
            Далее{" "}
            <span className="transition-transform group-hover:translate-x-1">
              →
            </span>
          </button>
        )}
      </footer>
    </div>
  );
}
