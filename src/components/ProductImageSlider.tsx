
"use client";

import { useEffect, useState, useRef } from "react";
import { ImageOff } from "lucide-react";
import { useReducedMotion } from "motion/react";

type Props = {
  images: readonly string[];
  alt: string;
  interval?: number;
  delay?: number;
  showIndicators?: boolean;
  className?: string;
  objectFit?: "cover" | "contain";
  enableZoom?: boolean;
};

export function ProductImageSlider({
  images,
  alt,
  interval = 4000,
  delay = 0,
  showIndicators = true,
  className = "",
  objectFit = "cover",
  enableZoom = true,
}: Props) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState<string[]>([]);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);

  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  // Suppression des doublons et des images indisponibles

  const validImages = [...new Set(images)].filter(
    (image) => image && !failed.includes(image)
  );

  const count = validImages.length;
  const currentIndex = count ? index % count : 0;

  // Détection de la visibilité à l'écran

  useEffect(() => {
    const element = ref.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  // Défilement automatique des images

  useEffect(() => {
    if (
      count < 2 ||
      paused ||
      reduceMotion ||
      !visible
    ) {
      return;
    }

    let timer: ReturnType<typeof setInterval> | undefined;

    const timeout = setTimeout(() => {
      setIndex((previous) => (previous + 1) % count);

      timer = setInterval(() => {
        setIndex((previous) => (previous + 1) % count);
      }, interval);
    }, interval + delay);

    return () => {
      clearTimeout(timeout);

      if (timer !== undefined) {
        clearInterval(timer);
      }
    };
  }, [
    count,
    paused,
    reduceMotion,
    visible,
    interval,
    delay,
  ]);

  return (
    <div
      ref={ref}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`relative h-full w-full overflow-hidden ${className}`}
    >
      {/* IMAGES DU SLIDER */}

      {count ? (
        validImages.map((image, i) => (
          <img
            key={image}
            src={image}
            alt={i === currentIndex ? alt : ""}
            aria-hidden={i !== currentIndex}
            loading="lazy"
            decoding="async"
            onError={() =>
              setFailed((previous) =>
                previous.includes(image)
                  ? previous
                  : [...previous, image]
              )
            }
            className={`absolute inset-0 h-full w-full object-center transition-opacity duration-700 ${
              objectFit === "contain"
                ? "object-contain"
                : "object-cover"
            } ${
              i === currentIndex
                ? "opacity-100"
                : "opacity-0"
            }`}
            style={{
              animationName:
                enableZoom &&
                i === currentIndex &&
                !reduceMotion
                  ? "shopImageZoom"
                  : "none",

              animationDuration:
                count === 1
                  ? "8s"
                  : `${interval + delay + 1000}ms`,

              animationTimingFunction:
                count === 1
                  ? "ease-in-out"
                  : "ease-out",

              animationDelay: "0ms",

              animationIterationCount:
                count === 1
                  ? "infinite"
                  : 1,

              animationDirection:
                count === 1
                  ? "alternate"
                  : "normal",

              animationFillMode:
                count === 1
                  ? "none"
                  : "both",

              animationPlayState:
                paused || !visible
                  ? "paused"
                  : "running",

              willChange:
                i === currentIndex &&
                visible &&
                !reduceMotion
                  ? enableZoom
                    ? "transform, opacity"
                    : "opacity"
                  : "auto",
            }}
          />
        ))
      ) : (
        /* IMAGE INDISPONIBLE */

        <div className="flex h-full w-full items-center justify-center bg-[#e3ece7]">
          <ImageOff
            size={38}
            strokeWidth={1}
            className="text-brand/30"
          />
        </div>
      )}

      {/* INDICATEURS DE DÉFILEMENT */}

      {showIndicators && count > 1 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5"
        >
          {validImages.map((image, i) => (
            <span
              key={image}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                i === currentIndex
                  ? "w-6 bg-[#c5a572]"
                  : "w-1.5 bg-white/70"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
