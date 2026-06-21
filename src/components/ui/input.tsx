import { cn } from "@/lib/utils";

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export function Input({ className, ...props }: InputProps) {
  return (
    <input
      className={cn(
        "w-full rounded-lg border border-white/10 bg-black/40 px-4 py-2 text-sm outline-none transition-colors placeholder:text-zinc-500 focus:border-purple-500",
        className
      )}
      {...props}
    />
  );
}
