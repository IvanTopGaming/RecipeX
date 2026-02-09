"use client";

import { useState, useRef, useEffect } from "react";

interface Option {
  label: string;
  value: string;
}

interface StyledSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  label?: string;
  variant?: "default" | "admin";
  colorStatus?: string;
  disabled?: boolean;
  className?: string;
}

export default function StyledSelect({
  value,
  onChange,
  options,
  label,
  variant = "default",
  colorStatus,
  disabled = false,
  className = "",
}: StyledSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  let borderColor = "border-zinc-700";
  let textColor = "text-white";
  let bgColor = "bg-zinc-900/50";

  const activeStatus = variant === "admin" ? colorStatus || value : "";

  if (variant === "admin") {
    if (activeStatus === "ADMIN") {
      borderColor = "border-red-500/50";
      textColor = "text-red-400";
      bgColor = "bg-red-500/10";
    } else if (activeStatus === "MODERATOR") {
      borderColor = "border-blue-500/50";
      textColor = "text-blue-400";
      bgColor = "bg-blue-500/10";
    } else {
      borderColor = "border-zinc-700";
      textColor = "text-zinc-400";
      bgColor = "bg-zinc-950/50";
    }
  } else {
    bgColor = "bg-zinc-900";
    borderColor = isOpen ? "border-orange-500" : "border-zinc-700";
    textColor = "text-white";
  }

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (newValue: string) => {
    if (!disabled) {
      onChange(newValue);
      setIsOpen(false);
    }
  };

  const selectedLabel =
    options.find((opt) => opt.value === value)?.label || value;

  const baseStyles =
    "w-full rounded-xl border outline-none transition-all duration-200 cursor-pointer flex items-center justify-between select-none relative";
  const sizeStyles =
    variant === "admin"
      ? "py-2 pl-3 pr-2 text-[10px] font-bold uppercase tracking-wider h-[34px]"
      : "py-4 pl-4 pr-4 text-base font-medium h-[58px]";

  const dropdownBg =
    variant === "admin"
      ? "bg-zinc-900 border-zinc-700"
      : "bg-zinc-900 border-zinc-700";

  return (
    <div className={`relative w-full ${className}`} ref={containerRef}>
      {label && (
        <label className="block text-xs font-bold text-zinc-400 uppercase mb-2 ml-1">
          {label}
        </label>
      )}

      <div
        className={`${baseStyles} ${sizeStyles} ${borderColor} ${textColor} ${bgColor} ${disabled ? "opacity-50 cursor-not-allowed" : "hover:border-opacity-80"}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <span className="truncate">{selectedLabel}</span>
        <svg
          className={`w-4 h-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""} ${variant === "admin" ? textColor : "text-zinc-500"}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </div>

      {isOpen && (
        <div
          className={`absolute top-full left-0 w-full mt-2 rounded-xl border shadow-2xl overflow-hidden z-[60] animate-in fade-in slide-in-from-top-2 duration-200 ${dropdownBg}`}
        >
          <div className="max-h-60 overflow-y-auto custom-scrollbar p-1">
            {options.map((opt) => (
              <div
                key={opt.value}
                onClick={() => handleSelect(opt.value)}
                className={`
                    cursor-pointer rounded-lg transition-colors flex items-center justify-between
                    ${variant === "admin" ? "px-3 py-2 text-xs font-bold uppercase" : "px-4 py-3 text-sm"}
                    ${opt.value === value ? "bg-zinc-800 text-white" : "text-zinc-400 hover:bg-zinc-800 hover:text-white"}
                `}
              >
                {opt.label}
                {opt.value === value && (
                  <span className="text-orange-500">●</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
