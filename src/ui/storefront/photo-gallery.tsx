"use client";

import { useRef, useState } from "react";
import { ProductImage } from "@/ui/shared/product-image";

/** Photos swipe with the browser's own scrolling; thumbnails drive the same track. */
export function PhotoGallery({ images, name }: { images: string[]; name: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  const show = (index: number) => {
    const element = track.current;
    if (!element) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({ left: index * element.clientWidth, behavior: still ? "instant" : "smooth" });
  };

  if (images.length < 2) {
    return <ProductImage src={images[0]} alt={name} eager className="aspect-square w-full md:rounded-2xl" />;
  }
  return (
    <div>
      <div className="relative overflow-hidden md:rounded-2xl">
        <div
          ref={track}
          tabIndex={0}
          role="region"
          aria-label={`Fotos de ${name}`}
          onScroll={(event) => setCurrent(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none]"
        >
          {images.map((image, index) => (
            <ProductImage key={image} src={image} alt={`${name}, foto ${index + 1}`} eager={index === 0} className="aspect-square w-full shrink-0 snap-center" />
          ))}
        </div>
        <p className="absolute bottom-3 right-3 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold tabular-nums text-white md:hidden">
          {current + 1} / {images.length}
        </p>
      </div>
      <div className="mt-3 flex gap-3 max-md:hidden">
        {images.map((image, index) => (
          <button
            key={image}
            type="button"
            aria-label={`Ver foto ${index + 1}`}
            aria-pressed={index === current}
            onClick={() => show(index)}
            className="press overflow-hidden rounded-xl border-2 border-transparent aria-pressed:border-gold"
          >
            <ProductImage src={image} alt="" className="size-20" />
          </button>
        ))}
      </div>
    </div>
  );
}
