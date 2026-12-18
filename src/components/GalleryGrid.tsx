
"use client";

import { useEffect, useRef, useState } from "react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  Pause,
  Play,
} from "lucide-react";

type Photo = {
  id: string;
  url: string;
  caption: string;
};

type Props = {
  photos: Photo[];
  title: string;
};

export function GalleryGrid({
  photos,
  title,
}: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const reduceMotion = useReducedMotion();

  const animatePhotos = !reduceMotion && !paused;

  function move(step: number) {
    setSelected((current) =>
      current === null || photos.length === 0
        ? null
        : (current + step + photos.length) % photos.length
    );
  }

  useEffect(() => {
    const dialog = dialogRef.current;

    if (selected !== null && dialog && !dialog.open) {
      dialog.showModal();
    }

    if (selected === null && dialog?.open) {
      dialog.close();
    }
  }, [selected]);

  useEffect(() => {
    if (selected === null) return;

    function handleKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight") {
        setSelected((current) =>
          current === null
            ? null
            : (current + 1) % photos.length
        );
      }

      if (event.key === "ArrowLeft") {
        setSelected((current) =>
          current === null
            ? null
            : (current - 1 + photos.length) % photos.length
        );
      }
    }

    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("keydown", handleKey);
    };
  }, [selected, photos.length]);

  // Empêche le défilement de la page
  // lorsque la photo est ouverte en plein écran.

  const isOpen = selected !== null;

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (!photos.length) return null;

  return (
    <section className="flex min-w-0 flex-col gap-6 py-6 md:gap-7 md:py-8">

      {/* TITRE DE LA RUBRIQUE */}

      <div className="flex flex-wrap items-end justify-between gap-4">

        <div className="flex flex-col gap-3">

          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#947647] md:text-xs">
            The Beauty Community
          </span>

          <h2 className="m-0! text-2xl! text-[#12402f] md:text-4xl!">
            {title}
          </h2>

          <div className="h-[2px] w-16 bg-[#c5a572]" />

        </div>

        {!reduceMotion && (
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#d5dfd9] px-3 py-2 text-xs text-[#12402f] md:px-4"
          >

            {paused ? (
              <Play size={15} />
            ) : (
              <Pause size={15} />
            )}

            {paused ? "Animer" : "Pause animations"}

          </button>
        )}

      </div>

      {/* GALERIE ANIMÉE */}
      {/* 2 COLONNES MOBILE / 4 COLONNES DESKTOP */}

      <div className="grid! grid-cols-2! gap-x-3 gap-y-7 sm:gap-x-5 md:gap-x-6 md:gap-y-9 lg:grid-cols-4!">

        {photos.map((photo, index) => (

          <motion.figure
            key={photo.id}
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 35 }
            }
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: true,
              amount: 0.08,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.7,
              delay: reduceMotion ? 0 : (index % 4) * 0.12,
            }}
            className="m-0! flex min-w-0 flex-col gap-3"
          >

            {/* MOUVEMENT FLOTTANT AUTOMATIQUE */}

            <motion.div
              animate={{
                y: animatePhotos ? [0, -7, 0] : 0,
              }}
              transition={{
                duration: animatePhotos
                  ? 4.5 + (index % 3)
                  : 0,

                repeat: animatePhotos
                  ? Infinity
                  : 0,

                delay: animatePhotos
                  ? (index % 4) * 0.45
                  : 0,

                ease: "easeInOut",
              }}
            >

              <motion.button
                type="button"
                onClick={() => setSelected(index)}
                aria-label={`Agrandir la photo ${index + 1}`}
                whileHover={
                  reduceMotion
                    ? undefined
                    : { scale: 1.025, y: -4 }
                }
                whileTap={
                  reduceMotion
                    ? undefined
                    : { scale: 0.98 }
                }
                className="group relative block! aspect-[3/4] w-full! cursor-zoom-in overflow-hidden rounded-xl! bg-[#e3ece7] p-0! shadow-sm transition-shadow hover:shadow-xl md:rounded-2xl!"
              >

                {/* ZOOM AUTOMATIQUE MOBILE ET DESKTOP */}

                <motion.img
                  src={photo.url}
                  alt={photo.caption || title}
                  loading="lazy"
                  decoding="async"
                  animate={{
                    scale: animatePhotos
                      ? [1, 1.07, 1]
                      : 1,
                  }}
                  transition={{
                    duration: animatePhotos
                      ? 9 + (index % 4)
                      : 0,

                    repeat: animatePhotos
                      ? Infinity
                      : 0,

                    ease: "easeInOut",
                  }}
                  className="absolute inset-0 block! h-full! w-full! object-cover object-center"
                />

                {/* DÉGRADÉ AU SURVOL */}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                {/* BOUTON AGRANDIR */}
                {/* TOUJOURS VISIBLE SUR MOBILE */}

                <span className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#12402f] shadow-lg md:bottom-3 md:right-3 md:h-9 md:w-9 md:opacity-0 md:transition-opacity md:group-hover:opacity-100 md:group-focus-visible:opacity-100">

                  <Maximize2 size={16} />

                </span>

              </motion.button>

            </motion.div>

            {/* LÉGENDE DE LA PHOTO */}

            {photo.caption && (
              <figcaption className="break-words px-1 text-xs leading-relaxed text-[#52615a] md:text-sm">

                {photo.caption}

              </figcaption>
            )}

          </motion.figure>

        ))}

      </div>

      {/* VISUALISATION PLEIN ÉCRAN */}

      <dialog
        ref={dialogRef}
        aria-label="Visualisation des photos"
        onClose={() => setSelected(null)}
        onCancel={() => setSelected(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            setSelected(null);
          }
        }}
        className="fixed inset-0 m-auto! h-[100dvh] max-h-[100dvh] w-screen max-w-none! overflow-hidden border-0 bg-[#061a13] p-0! text-white backdrop:bg-black/90"
      >

        {selected !== null && photos[selected] && (

          <div className="relative flex h-full w-full flex-col items-center justify-center gap-4 px-3 py-16 md:px-24">

            {/* FERMER */}

            <button
              type="button"
              autoFocus
              onClick={() => setSelected(null)}
              aria-label="Fermer la photo"
              className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white! md:right-5 md:top-5"
            >

              <X size={25} />

            </button>

            {/* COMPTEUR */}

            <span className="absolute left-5 top-7 text-sm text-white/70">

              {selected + 1} / {photos.length}

            </span>

            {/* PHOTO PRÉCÉDENTE */}

            {photos.length > 1 && (
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label="Photo précédente"
                className="absolute left-2 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white! backdrop-blur-sm md:left-6 md:bg-white/15"
              >

                <ChevronLeft size={26} />

              </button>
            )}

            {/* IMAGE AGRANDIE */}
            {/* NAVIGATION TACTILE SUR MOBILE */}

            <motion.img
              key={photos[selected].id}
              src={photos[selected].url}
              alt={photos[selected].caption || title}
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, scale: 0.96 }
              }
              animate={{
                opacity: 1,
                scale: 1,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.35,
              }}
              drag={
                photos.length > 1
                  ? "x"
                  : false
              }
              dragConstraints={{
                left: 0,
                right: 0,
              }}
              dragElastic={reduceMotion ? 0 : 0.2}
              dragMomentum={false}
              onDragEnd={(_, info) => {
                if (info.offset.x < -50) {
                  move(1);
                } else if (info.offset.x > 50) {
                  move(-1);
                }
              }}
              draggable={false}
              className="block max-h-[70dvh] max-w-full touch-pan-y select-none rounded-xl object-contain md:max-h-[75dvh]"
            />

            {/* PHOTO SUIVANTE */}

            {photos.length > 1 && (
              <button
                type="button"
                onClick={() => move(1)}
                aria-label="Photo suivante"
                className="absolute right-2 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white! backdrop-blur-sm md:right-6 md:bg-white/15"
              >

                <ChevronRight size={26} />

              </button>
            )}

            {/* LÉGENDE EN PLEIN ÉCRAN */}

            {photos[selected].caption && (
              <p className="max-w-full break-words px-4 text-center text-sm text-white/80">

                {photos[selected].caption}

              </p>
            )}

            {/* INDICATION DE NAVIGATION MOBILE */}

            {photos.length > 1 && (
              <div className="flex items-center justify-center gap-2 text-xs text-white/50 md:hidden">

                <ChevronLeft size={14} />

                Glissez pour voir les autres photos

                <ChevronRight size={14} />

              </div>
            )}

          </div>

        )}

      </dialog>

    </section>
  );
}
