import {
  isOrderStatus,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
} from "@/lib/order-config";
import { cn } from "@/lib/cn";

export function OrderStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  if (!isOrderStatus(status)) {
    return (
      <span className="rounded-full border border-stone-200 bg-stone-100 px-3 py-1 text-xs font-bold text-stone-700">
        {status}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-3 py-1 text-xs font-black",
        ORDER_STATUS_STYLES[status],
        className,
      )}
    >
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}
