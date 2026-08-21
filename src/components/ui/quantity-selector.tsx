"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  label?: string;
  className?: string;
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = Number.MAX_SAFE_INTEGER,
  disabled = false,
  label = "Quantity",
  className,
}: QuantitySelectorProps) {
  const upperBound = Math.max(min, max);
  const atMin = value <= min;
  const atMax = value >= upperBound;

  const clamp = (next: number) =>
    Math.min(Math.max(Math.floor(next) || min, min), upperBound);

  const guardedChange =
    (next: number) => (event: React.MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.stopPropagation();
      onChange(clamp(next));
    };

  const swallowClick = (event: React.MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div
      role="group"
      aria-label={label}
      onClick={swallowClick}
      onDoubleClick={swallowClick}
      className={cn(
        "inline-flex h-12 w-full items-center overflow-hidden rounded-xl",
        "border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm",
        "transition-colors duration-300",
        !disabled && "hover:border-white/[0.15]",
        "focus-within:border-purple-500/30 focus-within:ring-1 focus-within:ring-purple-500/30",
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || atMin}
        onClick={guardedChange(value - 1)}
        className={cn(
          "flex h-full w-11 shrink-0 items-center justify-center rounded-l-xl",
          "text-zinc-300 transition-all duration-200",
          "hover:bg-white/[0.06] hover:text-white active:bg-white/[0.08]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-purple-500",
          (disabled || atMin) &&
            "cursor-not-allowed opacity-40 hover:bg-transparent hover:text-zinc-300 active:bg-transparent"
        )}
      >
        <Minus className="h-4 w-4" />
      </button>

      <span
        aria-live="polite"
        aria-label={`${label}: ${value}`}
        className="min-w-10 flex-1 text-center text-sm font-semibold tabular-nums text-white select-none"
      >
        {value}
      </span>

      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || atMax}
        onClick={guardedChange(value + 1)}
        title={atMax ? `Only ${upperBound} in stock` : undefined}
        className={cn(
          "flex h-full w-11 shrink-0 items-center justify-center rounded-r-xl",
          "text-zinc-300 transition-all duration-200",
          "hover:bg-white/[0.06] hover:text-white active:bg-white/[0.08]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-purple-500",
          (disabled || atMax) &&
            "cursor-not-allowed opacity-40 hover:bg-transparent hover:text-zinc-300 active:bg-transparent"
        )}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
