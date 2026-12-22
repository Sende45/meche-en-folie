
import type { Metadata } from "next";
import Link from "next/link";

import {
  MapPin,
  ArrowRight,
  Store,
  Sparkles,
} from "lucide-react";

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
  const title = "Nos boutiques";

  return (
    <div className="flex flex-col gap-12 py-8 md:gap-16 md:py-12">

      {/* BANNIÈRE ANIMÉE */}

      <FadeIn>
        <section className="stores-hero relative isolate flex min-h-[340px] flex-col items-center justify-center gap-5 overflow-hidden rounded-3xl bg-brand px-6 py-16 text-center text-white md:min-h-[420px]">

          {/* ARRIÈRE-PLAN ANIMÉ */}

          <div
            aria-hidden="true"
            className="stores-hero-gradient absolute inset-0 -z-20"
          />

          <div
            aria-hidden="true"
            className="stores-orb stores-orb-one"
          />

          <div
            aria-hidden="true"
            className="stores-orb stores-orb-two"
          />

          <div
            aria-hidden="true"
            className="stores-decoration stores-decoration-left"
          />

          <div
            aria-hidden="true"
            className="stores-decoration stores-decoration-right"
          />

          {/* ICÔNE DE LOCALISATION */}

          <div className="stores-location-icon flex size-20 items-center justify-center rounded-full border border-gold/40 bg-white/5 text-gold">
            <MapPin size={36} strokeWidth={1.5} />
          </div>

          <span className="animate-fade-up text-[10px] font-bold uppercase tracking-[0.3em] text-gold">
            Retrouvez-nous à Abidjan
          </span>

          {/* TITRE ANIMÉ LETTRE PAR LETTRE */}

          <h1
            className="stores-title text-white!"
            aria-label={title}
          >
            {title.split(" ").map((word, wordIndex) => (
              <span
                key={wordIndex}
                className="stores-title-word"
                aria-hidden="true"
              >
                {word.split("").map((letter, letterIndex) => (
                  <span
                    key={letterIndex}
                    className="stores-title-letter"
                    style={{
                      animationDelay: `${
                        150 +
                        (
                          title
                            .split(" ")
                            .slice(0, wordIndex)
                            .join("").length +
                          letterIndex
                        ) * 65
                      }ms`,
                    }}
                  >
                    {letter}
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <div className="stores-gold-line" />

          <p className="animate-fade-up delay-200 max-w-xl text-sm leading-relaxed text-white/80 md:text-base">
            Venez découvrir nos collections, rencontrer
            notre équipe et bénéficier de conseils
            personnalisés dans nos boutiques.
          </p>

          <Link
            href="#nos-adresses"
            className="stores-discover-button btn gold animate-fade-up delay-300 mt-3"
          >
            Découvrir nos boutiques
            <ArrowRight size={18} />
          </Link>

        </section>
      </FadeIn>

      {/* PRÉSENTATION DES BOUTIQUES */}

      <section
        id="nos-adresses"
        className="flex scroll-mt-32 flex-col gap-8"
      >
        <FadeIn>
          <div className="flex flex-col items-center gap-3 text-center">

            <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-[#9a7945]">
              <Store size={16} />
              Notre présence à Abidjan
            </span>

            <h2>
              Deux adresses, une même passion.
            </h2>

            <div className="h-px w-16 bg-gold" />

            <p className="muted max-w-xl">
              Retrouvez l'univers Mèches en Folie
              et profitez d'un accompagnement
              personnalisé dans nos deux boutiques.
            </p>

          </div>
        </FadeIn>

        {/* CARTES ANIMÉES */}

        <div className="grid grid-cols-1! gap-8 lg:grid-cols-2!">

          {stores.map((store, index) => (
            <FadeIn
              key={store.name}
              delay={index * 0.2}
              className="h-full min-w-0"
            >
              <div className="stores-card-animation group relative h-full overflow-hidden rounded-3xl">

                <StoreCard store={store} />

                <div
                  aria-hidden="true"
                  className="stores-card-shine"
                />

              </div>
            </FadeIn>
          ))}

        </div>
      </section>

      {/* EXPÉRIENCE EN BOUTIQUE */}

      <section className="grid grid-cols-1! gap-4 md:grid-cols-3!">

        {[
          {
            number: "01",
            title: "Découvrez nos collections",
            description:
              "Explorez nos mèches, perruques et accessoires directement en boutique.",
          },
          {
            number: "02",
            title: "Des conseils personnalisés",
            description:
              "Notre équipe vous accompagne dans le choix de votre prochaine coiffure.",
          },
          {
            number: "03",
            title: "Une expérience beauté",
            description:
              "Prenez le temps de découvrir les textures, longueurs et styles qui vous correspondent.",
          },
        ].map((item, index) => (
          <FadeIn
            key={item.number}
            delay={index * 0.15}
            className="h-full"
          >
            <article className="stores-experience-card group flex h-full flex-col gap-4 rounded-2xl border border-[#d5dfd9] bg-white p-7">

              <span className="stores-experience-number text-4xl font-light text-gold">
                {item.number}
              </span>

              <div className="stores-experience-line" />

              <h3 className="text-lg!">
                {item.title}
              </h3>

              <p className="text-sm leading-relaxed text-[#52615a] transition-colors duration-300 group-hover:text-white/80">
                {item.description}
              </p>

            </article>
          </FadeIn>
        ))}

      </section>

      {/* ACHAT EN LIGNE */}

      <FadeIn>
        <section className="stores-online-banner relative isolate flex flex-col items-center gap-5 overflow-hidden rounded-3xl bg-[#e3ece7] px-6 py-14 text-center md:py-16">

          <div
            aria-hidden="true"
            className="stores-online-orb absolute -right-20 -top-24 -z-10 size-80 rounded-full bg-gold/20 blur-3xl"
          />

          <div className="stores-online-icon flex size-16 items-center justify-center rounded-full border border-brand/20 bg-white/60 text-brand">
            <Sparkles size={28} strokeWidth={1.5} />
          </div>

          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#9a7945]">
            Mèches en Folie
          </span>

          <h2>
            Votre shopping, où que vous soyez.
          </h2>

          <p className="muted max-w-xl">
            Retrouvez également notre collection
            directement sur notre boutique en ligne.
          </p>

          <Link
            href="/boutique"
            className="stores-online-button btn"
          >
            Acheter en ligne
            <ArrowRight size={18} />
          </Link>

        </section>
      </FadeIn>

    </div>
  );
}
