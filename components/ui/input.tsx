"use client";

import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      suppressHydrationWarning
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0",
        "rounded-[3px] border border-[#d1d9e6]",
        "bg-gradient-to-b from-white to-[#f8faff]",
        "px-3 py-1 text-sm text-[#262626]",
        "shadow-[0_1px_2px_rgba(0,53,128,0.05)]",
        "transition-colors outline-none",
        "placeholder:text-[#595959]",
        "focus-visible:border-[#0071c2]",
        "focus-visible:ring-2 focus-visible:ring-[#0071c2]/20",
        "disabled:pointer-events-none disabled:cursor-not-allowed",
        "disabled:bg-[#f1f3f6] disabled:opacity-60",
        "aria-invalid:border-destructive",
        "aria-invalid:ring-2 aria-invalid:ring-destructive/20",
        "file:inline-flex file:h-6 file:border-0",
        "file:bg-transparent file:text-sm file:font-medium",
        "file:text-foreground",
        "md:text-sm",
        "dark:border-white/15",
        "dark:bg-gradient-to-b dark:from-[#252b36] dark:to-[#1c1f26]",
        "dark:text-gray-100",
        "dark:placeholder:text-gray-400",
        "dark:disabled:bg-[#1c1f26]",
        "dark:aria-invalid:border-destructive/50",
        className
      )}
      {...props}
    />
  );
}

export { Input };
