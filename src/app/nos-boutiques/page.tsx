import type { Metadata } from "next";
import Link from "next/link";

import { MapPin, ArrowRight } from "lucide-react";
import { StoreCard } from "@/components/StoreCard";
import { FadeIn } from "@/components/animations/FadeIn";

export const metadata: Metadata = {
  title: "Nos boutiques",
  description:
    "Retrouvez Mèches en Folie à Zone 4 et aux Deux Plateaux Vallon, à Abidjan.",
};

const stores = [
  {
    name: "Zone 4",
    address:
      "Rue du Dr Blanchard, Zone 4, Abidjan, Côte d'Ivoire",
    phone: "07 78 89 89 00",
    image: "/images/stores/zone4.jpg",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(
        "Mèches en Folie Rue du Dr Blanchard Zone 4 Abidjan"
      ),
  },
  {
    name: "Deux Plateaux Vallon",
    address:
      "Rue des Jardins, Cocody, Abidjan, Côte d'Ivoire",
    phone: "07 58 38 38 50",
    image: "/images/stores/vallon.jpg",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(
        "Mèches en Folie Rue des Jardins Deux Plateaux Vallon Abidjan"
      ),
  },
];

export default function StoresPage() {
  return (
    <div className="flex flex-col gap-12 py-8 md:py-12">
      <FadeIn>
        <section className="flex flex-col items-center gap-5 rounded-3xl bg-brand px-6 py-16 text-center text-white">
          <MapPin size={40} className="text-gold" />

          <span className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
            Retrouvez-nous à Abidjan
          </span>

          <h1 className="text-white!">
            Nos boutiques
          </h1>

          <p className="max-w-xl leading-relaxed text-white/80">
            Venez découvrir nos collections, rencontrer
            notre équipe et bénéficier de conseils
            personnalisés dans nos boutiques.
          </p>
        </section>
      </FadeIn>

      <section className="grid grid-cols-1! gap-8 lg:grid-cols-2!">
        {stores.map((store, index) => (
          <FadeIn
            key={store.name}
            delay={index * 0.1}
            className="h-full"
          >
            <StoreCard store={store} />
          </FadeIn>
        ))}
      </section>

      <FadeIn>
        <section className="flex flex-col items-center gap-5 rounded-3xl bg-[#e3ece7] px-6 py-12 text-center">
          <h2>Votre shopping, où que vous soyez.</h2>

          <p className="muted max-w-xl">
            Retrouvez également notre collection
            directement sur notre boutique en ligne.
          </p>

          <Link href="/boutique" className="btn">
            Acheter en ligne
            <ArrowRight size={18} />
          </Link>
        </section>
      </FadeIn>
    </div>
  );
}