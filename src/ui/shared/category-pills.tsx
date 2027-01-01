import type { Category } from "@/modules/catalog/domain/category";

/** One-tap category filter. Scrolls sideways when it does not fit. */
export function CategoryPills({
  categories,
  value,
  onChange,
  className = "",
}: {
  categories: Category[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label="Categoría" className={`flex gap-2 overflow-x-auto overscroll-x-contain [scrollbar-width:none] ${className}`}>
      {[{ id: "", name: "Todo" }, ...categories].map((category) => (
        <button
          key={category.id}
          type="button"
          aria-pressed={value === category.id}
          onClick={() => onChange(category.id)}
          className="pill"
        >
          {category.name}
        </button>
      ))}
    </div>
  );
}
