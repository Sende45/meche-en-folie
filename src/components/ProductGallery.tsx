
"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ImageOff,
} from "lucide-react";

type Props = {
  name: string;
  images: string[];
};

export function ProductGallery({ name, images }: Props) {
  const photos = [...new Set(images.filter(Boolean))];

  const [selected, setSelected] = useState(0);

  const index = Math.min(
    selected,
    Math.max(0, photos.length - 1)
  );

  function previous() {
    setSelected(
      (index - 1 + photos.length) % photos.length
    );
  }

  function next() {
    setSelected((index + 1) % photos.length);
  }

  if (!photos.length) {
    return (
      <div className="flex aspect-square flex-col items-center justify-center gap-4 rounded-3xl bg-[#e3ece7] text-brand">
        <ImageOff size={48} strokeWidth={1} />
        <span>Photo bientôt disponible</span>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">

      {/* IMAGE PRINCIPALE */}

      <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white">
        <img
          key={photos[index]}
          src={photos[index]}
          alt={`${name} — Photo ${index + 1}`}
          className="animate-fade-in h-full w-full object-contain object-center"
          decoding="async"
        />

        {/* NAVIGATION ENTRE LES PHOTOS */}

        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={previous}
              aria-label="Photo précédente"
              className="absolute left-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand shadow-md"
            >
              <ChevronLeft size={24} />
            </button>

            <button
              type="button"
              onClick={next}
              aria-label="Photo suivante"
              className="absolute right-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand shadow-md"
            >
              <ChevronRight size={24} />
            </button>

            <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-4 py-2 text-xs text-white">
              {index + 1} / {photos.length}
            </span>
          </>
        )}
      </div>

      {/* MINIATURES */}

      {photos.length > 1 && (
        <div className="flex gap-3 overflow-x-auto p-1">
          {photos.map((photo, i) => (
            <button
              key={photo}
              type="button"
              onClick={() => setSelected(i)}
              aria-label={`Afficher la photo ${i + 1}`}
              aria-pressed={index === i}
              className={`h-24 w-24 shrink-0 overflow-hidden rounded-xl border-2 bg-white transition-all ${
                index === i
                  ? "border-[#c5a572]"
                  : "border-[#d5dfd9] opacity-70 hover:opacity-100"
              }`}
            >
              <img
                src={photo}
                alt={`${name} — Miniature ${i + 1}`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-contain object-center"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
