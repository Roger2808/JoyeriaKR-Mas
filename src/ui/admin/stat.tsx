import { formatMoney, type Money } from "@/shared/domain/money";

export function Stat({ label, value, note }: { label: string; value: Money | string; note?: string }) {
  return (
    <div className="panel p-4 sm:p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-xl font-semibold sm:text-2xl">
        {typeof value === "number" ? formatMoney(value) : value}
      </p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </div>
  );
}
