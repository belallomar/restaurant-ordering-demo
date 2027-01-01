import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  align?: "start" | "center";
  light?: boolean;
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "start",
  light = false,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "sm:flex-col sm:items-center sm:text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <p
            className={cn(
              "mb-2 inline-flex items-center gap-2 text-xs font-black",
              light ? "text-brand-200" : "text-brand-700",
            )}
          >
            <span
              className={cn(
                "h-0.5 w-4 rounded-full",
                light ? "bg-brand-300" : "bg-brand-600",
              )}
              aria-hidden="true"
            />
            {eyebrow}
          </p>
        )}
        <h2
          className={cn(
            "text-h2 font-black",
            light ? "text-white" : "text-forest-950",
          )}
        >
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              "measure mt-3 text-base leading-8",
              light ? "text-white/80" : "text-forest-900/70",
            )}
          >
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
