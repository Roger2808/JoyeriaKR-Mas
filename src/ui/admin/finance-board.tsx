"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { getClient } from "@/composition/client";
import type { FinanceEntryKind } from "@/modules/finance/domain/finance-entry";
import { formatMoney, fromQuetzales } from "@/shared/domain/money";
import { formatDate } from "@/ui/shared/labels";
import { Modal } from "@/ui/shared/modal";
import { useLiveQuery } from "@/ui/shared/use-live-query";
import { PageTitle } from "./admin-shell";
import { ErrorText } from "./error-text";
import { ResultsChart } from "./results-chart";
import { Stat } from "./stat";
import { useAction } from "./use-action";

const kindLabels: Record<FinanceEntryKind, string> = { expense: "Gasto", investment: "Inversión" };
const periods = [
  { days: 30, label: "Últimos 30 días" },
  { days: 90, label: "Últimos 90 días" },
  { days: 180, label: "Últimos 6 meses" },
];

export function FinanceBoard() {
  const [days, setDays] = useState(30);
  const [adding, setAdding] = useState(false);
  const { error, run } = useAction();
  const data = useLiveQuery(
    async (app) => {
      const [report, months, entries, products] = await Promise.all([
        app.finance.getReport(days),
        app.finance.getMonthlyResults(6),
        app.finance.listEntries(),
        app.catalog.listProducts(),
      ]);
      const inventoryCost = products.reduce((total, p) => total + p.cost * p.stock, 0);
      const inventoryPrice = products.reduce((total, p) => total + p.price * p.stock, 0);
      return { report, months, entries, inventoryCost, inventoryPrice };
    },
    null,
    days,
  );
  if (!data) return null;
  const { report } = data;

  return (
    <>
      <PageTitle title="Finanzas" wide>
        <select aria-label="Periodo" value={days} onChange={(e) => setDays(Number(e.target.value))} className="field min-w-0 sm:w-auto">
          {periods.map((period) => (
            <option key={period.days} value={period.days}>
              {period.label}
            </option>
          ))}
        </select>
        <button type="button" aria-label="Registrar movimiento" className="btn-gold" onClick={() => setAdding(true)}>
          <Plus className="size-4" aria-hidden />
          <span>
            Registrar<span className="max-sm:hidden"> movimiento</span>
          </span>
        </button>
      </PageTitle>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[20rem_1fr]">
        <section className="panel p-5">
          <h2 className="font-semibold">Resultado del periodo</h2>
          <dl className="mt-3 text-sm">
            <Row label="Ingresos por ventas" value={formatMoney(report.revenue)} />
            <Row label="Costo de lo vendido" value={formatMoney(-report.costOfSales)} />
            <Row label="Ganancia bruta" value={formatMoney(report.grossProfit)} strong />
            <Row label="Gastos" value={formatMoney(-report.expenses)} />
          </dl>
          <div className="mt-3 border-t-2 border-gold pt-4">
            <p className="text-sm text-muted">Ganancia neta</p>
            <p className="text-3xl font-semibold">{formatMoney(report.netProfit)}</p>
          </div>
        </section>
        <ResultsChart results={data.months} />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Stat label="Inversiones" value={report.investments} note="En el periodo elegido" />
        <Stat label="Inventario a costo" value={data.inventoryCost} note="Lo que tienes invertido hoy" />
        <Stat label="Inventario a precio de venta" value={data.inventoryPrice} note={`Ganancia posible: ${formatMoney(data.inventoryPrice - data.inventoryCost)}`} />
      </div>

      <section className="panel mt-6">
        <h2 className="border-b border-line px-4 py-3 font-semibold sm:px-5">Gastos e inversiones</h2>
        <ErrorText>{error}</ErrorText>
        <ul className="divide-y divide-line text-sm">
          {data.entries.map((entry) => (
            <li key={entry.id} className="flex items-center gap-3 py-2 pl-4 pr-1 sm:pl-5">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{entry.description}</p>
                <p className="text-muted">
                  {kindLabels[entry.kind]}, {formatDate(entry.occurredAt)}
                </p>
              </div>
              <p className="font-semibold tabular-nums">{formatMoney(entry.amount)}</p>
              <button type="button" className="btn-icon text-muted" aria-label={`Eliminar ${entry.description}`} onClick={() => run(() => getClient().container.finance.removeEntry(entry.id))}>
                <Trash2 className="size-4" aria-hidden />
              </button>
            </li>
          ))}
          {data.entries.length === 0 && <li className="px-5 py-6 text-muted">Todavía no hay movimientos.</li>}
        </ul>
      </section>

      {adding && (
        <Modal title="Registrar movimiento" onClose={() => setAdding(false)}>
          <EntryForm onDone={() => setAdding(false)} />
        </Modal>
      )}
    </>
  );
}

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 py-2 ${strong ? "border-t border-line font-semibold" : ""}`}>
      <dt className={strong ? "" : "text-muted"}>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}

function EntryForm({ onDone }: { onDone: () => void }) {
  const [kind, setKind] = useState<FinanceEntryKind>("expense");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const { error, run } = useAction();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const saved = await run(() =>
      getClient().container.finance.registerEntry({ kind, description, amount: fromQuetzales(Number(amount)) }),
    );
    if (saved) onDone();
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Tipo</span>
        <select className="field" value={kind} onChange={(e) => setKind(e.target.value as FinanceEntryKind)}>
          <option value="expense">Gasto (publicidad, envíos)</option>
          <option value="investment">Inversión (mercadería)</option>
        </select>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Descripción</span>
        <input className="field" value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Monto (Q)</span>
        <input className="field" type="number" inputMode="decimal" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </label>
      <ErrorText>{error}</ErrorText>
      <button type="submit" className="btn-gold max-sm:w-full">
        Guardar movimiento
      </button>
    </form>
  );
}
