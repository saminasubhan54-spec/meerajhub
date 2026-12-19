import type { ButtonHTMLAttributes } from "react";
type Variant = "default" | "outline" | "ghost" | "destructive";
export function Button({ variant = "default", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  const base = "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-50";
  const variants: Record<Variant, string> = { default: "bg-[#315447] text-white hover:bg-[#263f35]", outline: "border border-[#d7c7bb] bg-transparent hover:bg-[#f2e9e1]", ghost: "hover:bg-[#f2e9e1]", destructive: "bg-red-700 text-white hover:bg-red-800" };
  return <button data-slot="button" className={`${base} ${variants[variant]} ${className}`} {...props} />;
}
