"use client";

import { ImagePlus, X } from "lucide-react";
import { useState } from "react";
import { getClient } from "@/composition/client";
import type { Category } from "@/modules/catalog/domain/category";
import { profitMargin, unitProfit, type DepletedDisplay, type Finish, type Product } from "@/modules/catalog/domain/product";
import { formatMoney, fromQuetzales, toQuetzales } from "@/shared/domain/money";
import { depletedLabels, finishLabels } from "@/ui/shared/labels";
import { ProductImage } from "@/ui/shared/product-image";
import { ErrorText } from "./error-text";
import { readPhoto } from "./read-photo";
import { useAction } from "./use-action";

const MAX_PHOTOS = 4;

export function ProductForm({
  product,
  categories,
  onDone,
}: {
  product: Product | null;
  categories: Category[];
  onDone: () => void;
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? categories[0]?.id ?? "");
  const [finish, setFinish] = useState<Finish>(product?.finish ?? "gold");
  const [price, setPrice] = useState(product ? String(toQuetzales(product.price)) : "");
  const [cost, setCost] = useState(product ? String(toQuetzales(product.cost)) : "");
  const [stock, setStock] = useState(String(product?.stock ?? 1));
  const [images, setImages] = useState(product?.images ?? []);
  const [webVisible, setWebVisible] = useState(product?.webVisible ?? true);
  const [depletedDisplay, setDepletedDisplay] = useState<DepletedDisplay>(product?.depletedDisplay ?? "out_of_stock");
  const [confirmingRemoval, setConfirmingRemoval] = useState(false);
  const { error, run, setError } = useAction();

  const amounts = { price: fromQuetzales(Number(price)), cost: fromQuetzales(Number(cost)) };
  const { catalog } = getClient().container;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const saved = await run(() =>
      catalog.saveProduct({
        id: product?.id,
        name,
        description,
        categoryId,
        finish,
        ...amounts,
        stock: Number(stock),
        images,
        webVisible,
        depletedDisplay,
        featured: product?.featured ?? true,
      }),
    );
    if (saved) onDone();
  };

  const addPhotos = async (files: FileList | null) => {
    try {
      const photos = await Promise.all([...(files ?? [])].map(readPhoto));
      setImages((current) => [...current, ...photos].slice(0, MAX_PHOTOS));
      setError("");
    } catch {
      setError("No pudimos leer esa foto. Prueba con un archivo JPG o PNG.");
    }
  };

  const remove = async () => {
    if (product && (await run(() => catalog.removeProduct(product.id)))) onDone();
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div>
        <p className="mb-2 text-sm font-medium">Fotos</p>
        <div className="flex flex-wrap gap-3">
          {images.map((image, index) => (
            <div key={`${index}-${image.slice(-24)}`} className="relative">
              <ProductImage src={image} alt={`Foto ${index + 1}`} className="size-24 rounded-md" />
              <button
                type="button"
                aria-label={`Quitar foto ${index + 1}`}
                onClick={() => setImages(images.filter((_, i) => i !== index))}
                className="absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-black text-white"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          ))}
          {images.length < MAX_PHOTOS && (
            <label className="grid size-24 cursor-pointer place-items-center rounded-md border border-dashed border-control text-xs text-muted hover:bg-surface has-focus-visible:outline-2 has-focus-visible:outline-gold-ink">
              <span className="grid justify-items-center gap-1">
                <ImagePlus className="size-5" aria-hidden /> Subir foto
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={(event) => {
                  void addPhotos(event.target.files);
                }}
              />
            </label>
          )}
        </div>
      </div>
      <Field label="Nombre">
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Categoría">
          <select className="field" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Acabado">
          <select className="field" value={finish} onChange={(e) => setFinish(e.target.value as Finish)}>
            <option value="gold">{finishLabels.gold}</option>
            <option value="silver">{finishLabels.silver}</option>
          </select>
        </Field>
      </div>
      <div>
        <div className="grid grid-cols-3 gap-4">
          <Field label="Precio (Q)">
            <input className="field" type="number" inputMode="decimal" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
          </Field>
          <Field label="Costo (Q)">
            <input className="field" type="number" inputMode="decimal" min="0" step="0.01" value={cost} onChange={(e) => setCost(e.target.value)} />
          </Field>
          <Field label="Piezas">
            <input className="field" type="number" inputMode="numeric" min="0" step="1" value={stock} onChange={(e) => setStock(e.target.value)} />
          </Field>
        </div>
        {amounts.price > 0 && (
          <p className="mt-2 text-sm text-muted">
            Ganancia por pieza: <strong className="text-ink">{formatMoney(unitProfit(amounts))}</strong> (
            {Math.round(profitMargin(amounts) * 100)}% del precio)
          </p>
        )}
      </div>
      <Field label="Descripción">
        <textarea className="field" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      </Field>
      <div className="space-y-4 border-t border-line pt-5">
        <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
          <input type="checkbox" className="size-5 accent-[#a87510]" checked={webVisible} onChange={(e) => setWebVisible(e.target.checked)} />
          Visible en la página
        </label>
        <Field label="Cuando se venda la última pieza">
          <select className="field" value={depletedDisplay} onChange={(e) => setDepletedDisplay(e.target.value as DepletedDisplay)}>
            {Object.entries(depletedLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <ErrorText>{error}</ErrorText>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="submit" className="btn-gold max-sm:w-full">
          Guardar producto
        </button>
        {product &&
          (confirmingRemoval ? (
            <div className="flex items-center gap-1 text-sm">
              ¿Eliminarlo del todo?
              <button type="button" className="btn text-danger" onClick={remove}>
                Eliminar
              </button>
              <button type="button" className="btn" onClick={() => setConfirmingRemoval(false)}>
                No
              </button>
            </div>
          ) : (
            <button type="button" className="btn text-danger" onClick={() => setConfirmingRemoval(true)}>
              Eliminar producto
            </button>
          ))}
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}
