import { cn } from "@/lib/cn";

type BrandLogoProps = {
  className?: string;
  variant?: "default" | "light";
  compact?: boolean;
};

export function BrandLogo({
  className,
  variant = "default",
  compact = false,
}: BrandLogoProps) {
  const isLight = variant === "light";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className="relative grid size-11 shrink-0 place-items-center"
        aria-hidden={compact ? undefined : true}
      >
        <span className="grid size-9 rotate-45 place-items-center rounded-[0.7rem] border-2 border-forest-800 bg-brand-700 shadow-sm">
          <span className="-rotate-45 flex flex-col items-center justify-center text-white">
            <svg
              viewBox="0 0 24 24"
              className="size-3.5 fill-current"
              aria-hidden="true"
            >
              <path d="M13.5 2c.7 3-.4 4.8-1.8 6.3-1.2 1.3-2.5 2.5-2.5 4.7 0 1 .4 1.9.4 1.9-1.4-.5-2.4-1.8-2.7-3.2-1 1.2-1.7 2.7-1.7 4.3A6.8 6.8 0 0 0 12 22c4 0 7-2.9 7-6.8 0-4.6-3.7-7-5.5-13.2Z" />
            </svg>
            <span className="mt-0.5 text-xs font-black leading-none">مسلم</span>
          </span>
        </span>
      </span>

      {!compact && (
        <span className="flex flex-col items-start gap-1">
          <span
            className={cn(
              "text-xl font-black leading-none",
              isLight ? "text-white" : "text-forest-950",
            )}
          >
            مسلم
          </span>
          <span
            className={cn(
              "rounded-sm px-1.5 py-0.5 text-xs font-black leading-none tracking-[0.18em]",
              isLight
                ? "bg-brand-700 text-white"
                : "bg-forest-800 text-white",
            )}
            dir="ltr"
          >
            MOUSLIM
          </span>
        </span>
      )}
    </span>
  );
}
