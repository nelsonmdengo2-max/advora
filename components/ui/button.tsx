import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl font-bold transition-all outline-none focus-visible:ring-2 focus-visible:ring-[#8BDDFB]/40 disabled:cursor-not-allowed disabled:opacity-60",
  {
    variants: {
      variant: {
        primary: "bg-[#B6F36A] text-[#111B25] hover:bg-[#C8FF7C] shadow-lg shadow-lime-300/10",
        accent:
          "bg-gradient-to-r from-cyan-300 to-blue-300 text-slate-950 hover:brightness-110 shadow-lg shadow-cyan-300/10",
        secondary: "border border-white/15 bg-white/[.06] text-white hover:bg-white/[.12]",
        ghost: "text-slate-200 hover:bg-white/[.08]",
        outline: "border border-white/15 bg-transparent text-slate-200 hover:bg-white/[.08]",
        danger: "bg-red-500/90 text-white hover:bg-red-500",
      },
      size: {
        sm: "min-h-9 px-3.5 text-xs",
        md: "min-h-11 px-5 text-sm",
        lg: "min-h-13 px-7 text-sm",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

export function Button({ className, variant, size, loading, children, disabled, ...props }: ButtonProps) {
  return (
    <button className={cn(buttonVariants({ variant, size }), className)} disabled={disabled || loading} {...props}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
