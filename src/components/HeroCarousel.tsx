"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Sparkles } from "lucide-react";

const base = "https://res.cloudinary.com/lacnn0m0/image/upload/f_auto/q_auto/";
const slides = [
  "Screenshot_20261217_034819_Instagram.jpg",
  "Screenshot_20261217_034907_Instagram.jpg",
  "Screenshot_20261217_034847_Instagram.jpg",
  "Screenshot_20261217_035607_Instagram.jpg",
  "Screenshot_20261217_040532_Instagram.jpg",
  "IMG_2373.JPG.jpg",
  "IMG_0657.JPG.jpg",
  "IMG_1440.JPG.jpg",
  "IMG_2374.JPG.jpg",
  "IMG_9571.JPG.jpg",
  "IMG_0650.JPG.jpg",
  "IMG_4155.jpg",
].map((name) => `${base}${name}`);

export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (paused || reduced) return;
    const timer = window.setInterval(() => setIndex(i => (i + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, [paused, reduced, index]);
  const move = (step: number) => setIndex(i => (i + step + slides.length) % slides.length);
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden md:left-[40%]">
        {slides.map((url, i) => (
          <div key={url} className="absolute inset-0 bg-cover bg-center motion-safe:transition-[opacity,transform] motion-safe:duration-1000 motion-safe:ease-in-out"
            style={{ backgroundImage: `url('${url}')`, backgroundPosition: "center 35%", opacity: index === i ? 1 : 0, transform: reduced ? "none" : index === i ? "scale(1.04)" : "scale(1)" }} />
        ))}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute right-[8%] top-[18%] z-10 hidden text-[#c5a572] md:block">
        <Sparkles size={28} className="motion-safe:animate-pulse" />
      </div>
      <div role="group" aria-label="Navigation du carrousel" className="absolute bottom-3 right-4 z-30 flex items-center gap-1 rounded-full bg-[#0a2b1e]/85 px-3 py-2 text-white md:bottom-5 md:right-6">
        <button type="button" aria-label="Photo précédente" onClick={() => move(-1)} className="inline-flex items-center justify-center text-white"><ChevronLeft size={20} /></button>
        {slides.map((url, i) => <button key={url} type="button" aria-label={`Photo ${i + 1}`} aria-current={index === i ? "true" : undefined} onClick={() => setIndex(i)} className="inline-flex h-6 w-3 items-center justify-center md:w-5"><span className="block h-2 rounded-full transition-all" style={{width: index === i ? 12 : 6, background: index === i ? "#c5a572" : "#ffffff99"}} /></button>)}
        <button type="button" aria-label="Photo suivante" onClick={() => move(1)} className="inline-flex items-center justify-center text-white"><ChevronRight size={20} /></button>
        {!reduced && <button type="button" aria-label={paused ? "Reprendre le défilement" : "Mettre en pause"} onClick={() => setPaused(p => !p)} className="inline-flex items-center justify-center text-white">{paused ? <Play size={16} /> : <Pause size={16} />}</button>}
      </div>
    </>
  );
}
