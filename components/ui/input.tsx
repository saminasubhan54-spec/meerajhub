import type { InputHTMLAttributes } from "react";
export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input data-slot="input" className={`flex h-10 w-full rounded-md border border-[#d7c7bb] bg-white px-3 py-2 text-sm placeholder:text-[#625b56] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#315447] disabled:cursor-not-allowed disabled:opacity-50 ${className}`} {...props} />;
}
