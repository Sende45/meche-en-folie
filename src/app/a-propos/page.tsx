
import type { Metadata } from "next";
import Link from "next/link";

import {
  ArrowRight,
  Heart,
  ShieldCheck,
  Sparkles,
  Headphones,
  Store,
  CalendarDays,
  Layers3,
} from "lucide-react";

import { FadeIn } from "@/components/animations/FadeIn";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "Découvrez l'histoire et l'expertise de Mèches en Folie depuis 2014.",
};

const values = [
  {
    icon: ShieldCheck,
    title: "La qualité",
    description:
      "Une attention particulière portée à la sélection de nos produits.",
  },
  {
    icon: Heart,
    title: "La passion",
    description:
      "Une passion pour la beauté et l'expression de soi.",
  },
  {
    icon: Sparkles,
    title: "La diversité",
    description:
      "Des textures et des styles pour différentes envies.",
  },
  {
    icon: Headphones,
    title: "La proximité",
    description:
      "Une équipe à votre écoute pour vous accompagner.",
  },
];

const stats = [
  {
    icon: CalendarDays,
    value: "2014",
    label: "Notre histoire",
  },
  {
    icon: Store,
    value: "2",
    label: "Boutiques",
  },
  {
    icon: Layers3,
    value: "4",
    label: "Univers beauté",
  },
];

export default function AboutPage() {
  const heroTitle = "Bien plus que des mèches.";
  const words = heroTitle.split(" ");

  return (
    <div className="flex flex-col gap-16 py-8 md:gap-20 md:py-12">

      {/* =====================================
          BANNIÈRE PRINCIPALE
      ====================================== */}

      <FadeIn>
        <section className="about-hero relative isolate flex min-h-[440px] flex-col justify-center overflow-hidden rounded-3xl bg-brand px-8 py-16 md:min-h-[520px] md:px-16">

          {/* PHOTO DE COUVERTURE */}

          <div
            aria-hidden="true"
            className="about-hero-image absolute inset-0 -z-20 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('/images/about/banner.jpg')",
            }}
          />

          {/* DÉGRADÉ */}

          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0a2b1e]/95 via-[#12402f]/75 to-[#12402f]/10"
          />

          {/* HALOS DÉCORATIFS */}

          <div
            aria-hidden="true"
            className="about-hero-orb"
          />

          <div
            aria-hidden="true"
            className="about-hero-circle"
          />

          {/* CONTENU */}

          <div className="flex max-w-2xl flex-col gap-6">

            <div className="animate-fade-up flex items-center gap-3">
              <span className="about-small-line" />

              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold md:text-xs">
                Notre histoire · Depuis 2014
              </span>
            </div>

            {/* TITRE LETTRE PAR LETTRE */}

            <h1
              aria-label={heroTitle}
              className="about-animated-title text-white!"
            >
              {words.map((word, wordIndex) => (
                <span
                  key={wordIndex}
                  className="about-title-word"
                  aria-hidden="true"
                >
                  {word.split("").map((letter, letterIndex) => (
                    <span
                      key={letterIndex}
                      className="about-title-letter"
                      style={{
                        animationDelay: `${
                          150 +
                          (
                            words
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

            <div className="about-hero-line" />

            <p className="animate-fade-up delay-200 max-w-lg leading-relaxed text-white/85">
              Une passion pour la beauté, une exigence
              de qualité et une expertise au service
              de chaque femme.
            </p>

            <Link
              href="/boutique"
              className="about-button btn gold animate-fade-up delay-300 w-fit"
            >
              Découvrir la collection
              <ArrowRight size={18} />
            </Link>

          </div>

          {/* SIGNATURE DE LA MARQUE */}

          <div className="absolute bottom-8 right-10 hidden flex-col items-end gap-2 md:flex">
            <span className="text-[10px] uppercase tracking-[0.3em] text-white/60">
              Mèches en Folie
            </span>

            <span className="font-serif text-3xl italic text-gold">
              Depuis 2014
            </span>
          </div>

        </section>
      </FadeIn>

      {/* =====================================
          NOTRE HISTOIRE
      ====================================== */}

      <section className="grid grid-cols-1! items-center gap-12 lg:grid-cols-2! lg:gap-20">

        {/* PORTRAIT DE LA FONDATRICE */}

        <FadeIn>
          <div className="about-founder-wrapper relative mx-auto w-full max-w-lg pb-5 pr-5">

            <div
              aria-hidden="true"
              className="about-founder-frame absolute inset-0 left-5 top-5 rounded-3xl border border-gold"
            />

            <div className="about-founder-photo group relative aspect-[4/5] overflow-hidden rounded-3xl bg-[#e3ece7]">

              <div
                role="img"
                aria-label="La fondatrice de Mèches en Folie"
                className="about-founder-image absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage:
                    "url('/images/about/fondatrice.jpg')",
                }}
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#08291d]/70 via-transparent to-transparent" />

              <div className="about-founder-shine" />

              <div className="absolute bottom-7 left-7 right-7 flex flex-col gap-2">

                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold">
                  Une histoire de passion
                </span>

                <span className="font-serif text-2xl text-white">
                  Mèches en Folie
                </span>

              </div>

            </div>

            {/* CARTOUCHE DEPUIS 2014 */}

            <div className="about-founder-badge absolute -bottom-2 right-0 flex flex-col gap-1 rounded-2xl border border-gold/50 bg-brand px-6 py-5 text-center shadow-xl">

              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">
                Depuis
              </span>

              <strong className="font-serif text-4xl text-gold">
                2014
              </strong>

            </div>

          </div>
        </FadeIn>

        {/* TEXTE DU PARCOURS */}

        <div className="flex flex-col gap-6">

          <FadeIn delay={0.1}>
            <div className="flex items-center gap-3">

              <span className="h-px w-10 bg-gold" />

              <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#9a7945]">
                Notre parcours
              </span>

            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <h2 className="about-story-title">
              L&apos;excellence capillaire au service de votre beauté.
            </h2>
          </FadeIn>

          <FadeIn delay={0.3}>
            <p className="leading-relaxed text-[#52615a]">
              Depuis 2014, Mèches en Folie développe
              son expertise dans l&apos;univers capillaire.
            </p>
          </FadeIn>

          <FadeIn delay={0.4}>
            <p className="leading-relaxed text-[#52615a]">
              Notre ambition est de proposer à chaque
              femme des produits qui lui permettent
              d&apos;affirmer son style, sa personnalité
              et sa confiance en elle.
            </p>
          </FadeIn>

          <FadeIn delay={0.5}>
            <p className="leading-relaxed text-[#52615a]">
              Des mèches aux perruques, en passant par
              les frontales, closures et accessoires,
              notre collection accompagne toutes vos
              envies de beauté.
            </p>
          </FadeIn>

          <FadeIn delay={0.6}>
            <Link
              href="/nos-boutiques"
              className="about-button btn w-fit"
            >
              Rencontrer notre équipe
              <ArrowRight size={18} />
            </Link>
          </FadeIn>

        </div>

      </section>

      {/* =====================================
          CHIFFRES CLÉS
      ====================================== */}

      <FadeIn>
        <section className="about-stats-section relative isolate overflow-hidden rounded-3xl bg-brand px-4 py-10 text-white md:px-12 md:py-14">

          <div
            aria-hidden="true"
            className="about-stats-orb"
          />

          <div className="mb-8 flex flex-col items-center gap-3 text-center">

            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-gold">
              Mèches en Folie en quelques chiffres
            </span>

            <div className="h-px w-12 bg-gold/60" />

          </div>

          <div className="grid grid-cols-3! gap-2 md:gap-8">

            {stats.map((stat, index) => {
              const Icon = stat.icon;

              return (
                <FadeIn
                  key={stat.label}
                  delay={index * 0.18}
                  className="h-full"
                >
                  <div className="about-stat-card group flex h-full flex-col items-center gap-3 rounded-2xl px-2 py-5 text-center md:p-8">

                    <div className="about-stat-icon flex size-10 items-center justify-center rounded-full border border-gold/30 bg-white/5 text-gold md:size-14">

                      <Icon size={23} strokeWidth={1.5} />

                    </div>

                    <strong className="about-stat-number font-serif text-3xl text-gold md:text-6xl">
                      {stat.value}
                    </strong>

                    <span className="text-[10px] text-white/80 md:text-sm">
                      {stat.label}
                    </span>

                    <div className="about-stat-line" />

                  </div>
                </FadeIn>
              );
            })}

          </div>

        </section>
      </FadeIn>

      {/* =====================================
          NOS ENGAGEMENTS
      ====================================== */}

      <section className="flex flex-col gap-10">

        <FadeIn>
          <div className="flex flex-col items-center gap-3 text-center">

            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#9a7945]">
              Nos engagements
            </span>

            <h2>Ce qui nous anime</h2>

            <div className="h-px w-16 bg-gold" />

            <p className="muted max-w-lg">
              Des valeurs qui nous accompagnent
              chaque jour dans notre passion
              pour votre beauté.
            </p>

          </div>
        </FadeIn>

        <div className="grid grid-cols-2! gap-4 lg:grid-cols-4!">

          {values.map((value, index) => {
            const Icon = value.icon;

            return (
              <FadeIn
                key={value.title}
                delay={index * 0.12}
                className="h-full"
              >
                <article className="about-value-card group relative isolate flex h-full flex-col items-center gap-5 overflow-hidden rounded-2xl border border-[#d5dfd9] bg-white px-4 py-8 text-center md:px-6 md:py-10">

                  {/* EFFET LUMINEUX */}

                  <div
                    aria-hidden="true"
                    className="about-value-shine"
                  />

                  {/* NUMÉRO */}

                  <span className="absolute right-4 top-3 text-[10px] font-semibold text-[#9a7945]/60 transition-colors group-hover:text-gold/70">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  {/* ICÔNE */}

                  <div className="about-value-icon flex size-16 items-center justify-center rounded-full bg-[#e3ece7] text-brand">

                    <Icon size={28} strokeWidth={1.6} />

                  </div>

                  <h3 className="about-value-title">
                    {value.title}
                  </h3>

                  <p className="about-value-description text-xs leading-relaxed text-[#52615a] md:text-sm">
                    {value.description}
                  </p>

                  <div className="about-value-line" />

                </article>
              </FadeIn>
            );
          })}

        </div>

      </section>

      {/* =====================================
          SIGNATURE DE LA MARQUE
      ====================================== */}

      <FadeIn>
        <section className="about-signature relative isolate flex flex-col items-center gap-6 overflow-hidden rounded-3xl bg-[#e3ece7] px-6 py-14 text-center md:px-12 md:py-20">

          <div
            aria-hidden="true"
            className="about-signature-orb"
          />

          <div className="about-signature-icon flex size-16 items-center justify-center rounded-full border border-brand/20 bg-white/60 text-brand">

            <Sparkles size={28} strokeWidth={1.5} />

          </div>

          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#9a7945]">
            The Beauty Experience
          </span>

          <h2 className="max-w-2xl">
            Votre beauté, votre signature.
          </h2>

          <p className="muted max-w-lg">
            Découvrez les collections Mèches en Folie
            et trouvez le style qui vous ressemble.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">

            <Link
              href="/boutique"
              className="about-button btn"
            >
              Explorer notre collection
              <ArrowRight size={18} />
            </Link>

            <Link
              href="/nos-boutiques"
              className="about-button inline-flex items-center gap-2 rounded-xl border border-brand/30 px-5 py-3 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
            >
              <Store size={18} />
              Nos boutiques
            </Link>

          </div>

        </section>
      </FadeIn>

    </div>
  );
}
