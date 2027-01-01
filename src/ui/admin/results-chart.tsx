"use client";

import { useState } from "react";
import type { MonthlyResult } from "@/modules/finance/domain/finance-report";
import { formatMoney } from "@/shared/domain/money";

const shortMonth = new Intl.DateTimeFormat("es-GT", { month: "short", timeZone: "UTC" });
const longMonth = new Intl.DateTimeFormat("es-GT", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const toDate = (month: string) => new Date(`${month}-15T00:00:00Z`);

/** Rounds up so the axis ends on a readable amount. */
function niceMax(value: number): number {
  const power = 10 ** Math.floor(Math.log10(Math.max(value, 10000)));
  return [1, 2, 3, 4, 5, 6, 8, 10].map((n) => n * power).find((n) => n >= value) ?? value;
}

export function ResultsChart({ results }: { results: MonthlyResult[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(0, ...results.flatMap((r) => [r.revenue, r.outflow])));
  const shown = active === null ? null : results[active];

  return (
    <figure className="panel p-4 sm:p-5">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 className="font-semibold">Últimos seis meses</h2>
        <ul className="flex flex-wrap gap-4 text-sm text-muted">
          <li className="flex items-center gap-2">
            <span className="size-3 rounded-sm bg-chart-in" /> Ingresos
          </li>
          <li className="flex items-center gap-2">
            <span className="size-3 rounded-sm bg-chart-out" /> Costos y gastos
          </li>
        </ul>
      </figcaption>
      <p className="mt-3 min-h-10 text-sm text-muted sm:min-h-5" aria-live="polite">
        {shown
          ? `${longMonth.format(toDate(shown.month))}: entraron ${formatMoney(shown.revenue)}, salieron ${formatMoney(shown.outflow)}, quedaron ${formatMoney(shown.revenue - shown.outflow)}.`
          : "Toca un mes para ver el detalle."}
      </p>
      <div className="relative mt-4 h-52 pl-14">
        {[1, 0.5, 0].map((fraction) => (
          <div key={fraction} className="absolute inset-x-0 border-t border-line" style={{ top: `${(1 - fraction) * 100}%` }}>
            <span className="absolute left-0 top-0 -translate-y-1/2 bg-raised pr-2 text-xs tabular-nums text-muted">
              {formatMoney(max * fraction)}
            </span>
          </div>
        ))}
        <div className="relative flex h-full">
          {results.map((result, index) => (
            <button
              key={result.month}
              type="button"
              aria-label={`${longMonth.format(toDate(result.month))}: ingresos ${formatMoney(result.revenue)}, costos y gastos ${formatMoney(result.outflow)}`}
              onMouseEnter={() => setActive(index)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
              className={`flex h-full flex-1 items-end justify-center gap-0.5 transition-opacity ${
                active !== null && active !== index ? "opacity-45" : ""
              }`}
            >
              <span className="w-2/5 max-w-6 rounded-t bg-chart-in" style={{ height: `${(result.revenue / max) * 100}%` }} />
              <span className="w-2/5 max-w-6 rounded-t bg-chart-out" style={{ height: `${(result.outflow / max) * 100}%` }} />
            </button>
          ))}
        </div>
      </div>
      <div className="mt-2 flex pl-14 text-xs text-muted" aria-hidden>
        {results.map((result) => (
          <span key={result.month} className="flex-1 text-center">
            {shortMonth.format(toDate(result.month))}
          </span>
        ))}
      </div>
    </figure>
  );
}
