import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide",
  {
    variants: {
      variant: {
        default: "border border-white/10 bg-white/[.06] text-slate-300",
        success: "border border-emerald-300/20 bg-emerald-300/10 text-emerald-200",
        warning: "border border-amber-300/20 bg-amber-300/10 text-amber-200",
        danger: "border border-red-400/20 bg-red-400/10 text-red-200",
        info: "border border-cyan-300/20 bg-cyan-300/10 text-cyan-200",
        lime: "border border-[#B6F36A]/20 bg-[#B6F36A]/10 text-[#C7F98D]",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
