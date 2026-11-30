import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const badgeVariants = cva(
    "inline-flex items-center justify-center rounded-full border px-2.5 py-0.5 text-xs font-semibold w-fit whitespace-nowrap shrink-0 transition-colors shadow-xs",
    {
        variants: {
            variant: {
                default:
                    "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700",
                secondary:
                    "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
                destructive:
                    "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100",
                outline: "border-slate-300 bg-white text-slate-800",
                success:
                    "border-emerald-300 bg-emerald-100 text-emerald-900 font-bold",
                warning:
                    "border-amber-300 bg-amber-50 text-amber-900 font-semibold",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
);

export interface BadgeProps
    extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> { }

function Badge({ className, variant, ...props }: BadgeProps) {
    return (
        <div className={cn(badgeVariants({ variant }), className)} {...props} />
    );
}

export { Badge, badgeVariants };
