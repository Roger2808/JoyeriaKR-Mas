"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { getClient } from "@/composition/client";
import { useLiveQuery } from "@/ui/shared/use-live-query";
import { PageTitle } from "./admin-shell";
import { ErrorText } from "./error-text";
import { useAction } from "./use-action";

export function CategoryManager() {
  const categories = useLiveQuery((app) => app.catalog.listCategories(), []);
  const products = useLiveQuery((app) => app.catalog.listProducts(), []);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const { error, run } = useAction();
  const { catalog } = getClient().container;

  const add = async (event: React.FormEvent) => {
    event.preventDefault();
    if (await run(() => catalog.saveCategory({ name }))) setName("");
  };
  const rename = async (event: React.FormEvent) => {
    event.preventDefault();
    if (editing && (await run(() => catalog.saveCategory(editing)))) setEditing(null);
  };

  return (
    <div className="max-w-2xl">
      <PageTitle title="Categorías" />
      <form onSubmit={add} className="flex gap-2">
        <input aria-label="Nombre de la categoría" className="field" placeholder="Ej. Relojes" value={name} onChange={(e) => setName(e.target.value)} />
        <button type="submit" className="btn-gold shrink-0">
          <span>
            Agregar<span className="max-sm:hidden"> categoría</span>
          </span>
        </button>
      </form>
      <div className="mt-3">
        <ErrorText>{error}</ErrorText>
      </div>
      <ul className="panel mt-3 divide-y divide-line">
        {categories.map((category) => {
          const count = products.filter((product) => product.categoryId === category.id).length;
          return (
            <li key={category.id} className="flex min-h-16 items-center gap-1 py-2 pl-4 pr-1">
              {editing?.id === category.id ? (
                <form onSubmit={rename} className="flex flex-1 gap-2 pr-2">
                  <input autoFocus aria-label="Nuevo nombre" className="field" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                  <button type="submit" className="btn-solid">
                    Guardar
                  </button>
                </form>
              ) : (
                <>
                  <div className="min-w-0 flex-1 break-words">
                    <p className="font-medium">{category.name}</p>
                    <p className="text-sm text-muted">
                      {count} {count === 1 ? "producto" : "productos"}
                    </p>
                  </div>
                  <button type="button" className="btn-icon" aria-label={`Cambiar nombre de ${category.name}`} onClick={() => setEditing({ id: category.id, name: category.name })}>
                    <Pencil className="size-4" aria-hidden />
                  </button>
                  <button type="button" className="btn-icon" aria-label={`Eliminar ${category.name}`} onClick={() => run(() => catalog.removeCategory(category.id))}>
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
