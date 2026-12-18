"use client";

import { useState, useRef, useEffect } from "react";
import { ImagePlus, Upload, X, Images } from "lucide-react";

type SelectedPhoto = {
  id: string;
  file: File;
  url: string;
};

export default function GalleryUpload() {
  const inputRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLInputElement>(null);
  const urlsRef = useRef(new Set<string>());

  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const urls = urlsRef.current;

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  function updateFiles(next: SelectedPhoto[]) {
    const transfer = new DataTransfer();

    next.forEach((photo) => {
      transfer.items.add(photo.file);
    });

    if (inputRef.current) {
      inputRef.current.files = transfer.files;
    }

    setPhotos(next);
  }

  function addPhotos(files: FileList | null) {
    if (!files) return;

    setError("");

    const selected: SelectedPhoto[] = [];

    for (const file of Array.from(files)) {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type)
      ) {
        setError("Formats acceptés : JPG, PNG et WebP.");
        continue;
      }

      if (file.size > 4 * 1024 * 1024) {
        setError("Chaque photo doit faire moins de 4 Mo.");
        continue;
      }

      const url = URL.createObjectURL(file);

      urlsRef.current.add(url);

      selected.push({
        id: crypto.randomUUID(),
        file,
        url,
      });
    }

    updateFiles([...photos, ...selected]);

    if (pickerRef.current) {
      pickerRef.current.value = "";
    }
  }

  function removePhoto(id: string) {
    const photo = photos.find((p) => p.id === id);

    if (photo) {
      URL.revokeObjectURL(photo.url);
      urlsRef.current.delete(photo.url);
    }

    updateFiles(photos.filter((p) => p.id !== id));
  }

  function removeAll() {
    photos.forEach((photo) => {
      URL.revokeObjectURL(photo.url);
      urlsRef.current.delete(photo.url);
    });

    updateFiles([]);
    setError("");
  }

  return (
    <div className="flex w-full flex-col gap-5">

      <input
        ref={inputRef}
        type="file"
        name="images"
        multiple
        className="hidden!"
      />

      <input
        ref={pickerRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        className="hidden!"
        onChange={(event) => addPhotos(event.target.files)}
      />

      {photos.length > 0 && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">

            <div className="flex items-center gap-2 text-brand">

              <Images size={22} />

              <strong>
                {photos.length} photo(s) sélectionnée(s)
              </strong>

            </div>

            <button
              type="button"
              onClick={removeAll}
              className="text-sm text-red-600"
            >
              Tout retirer
            </button>

          </div>

          <div className="grid grid-cols-2! gap-4 md:grid-cols-3! xl:grid-cols-4!">

            {photos.map((photo) => (
              <div
                key={photo.id}
                className="relative overflow-hidden rounded-2xl border border-[#d5dfd9] bg-white"
              >

                <img
                  src={photo.url}
                  alt={photo.file.name}
                  className="aspect-[3/4] w-full object-cover"
                />

                <button
                  type="button"
                  aria-label={`Retirer ${photo.file.name}`}
                  onClick={() => removePhoto(photo.id)}
                  className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white"
                >
                  <X size={17} />
                </button>

                <p className="truncate p-3 text-xs text-[#52615a]">
                  {photo.file.name}
                </p>

              </div>
            ))}

          </div>
        </>
      )}

      <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-[#c5a572] bg-[#f6f8f6] p-8 text-center">

        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e3ece7]">

          <ImagePlus
            size={32}
            className="text-[#12402f]"
          />

        </div>

        <h3 className="m-0! text-lg! text-[#12402f]">
          {photos.length
            ? "Ajouter d'autres photos"
            : "Sélectionner des photos"}
        </h3>

        <p className="text-sm text-[#52615a]">
          Vous pouvez sélectionner plusieurs images.
        </p>

        <p className="text-xs text-[#52615a]">
          JPG, PNG ou WebP · 4 Mo maximum par photo
        </p>

        <button
          type="button"
          onClick={() => pickerRef.current?.click()}
          className="btn"
        >
          <Upload size={18} />

          {photos.length
            ? "Ajouter des photos"
            : "Choisir des photos"}

        </button>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

      </div>

    </div>
  );
}