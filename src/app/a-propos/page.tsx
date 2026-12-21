import type { Metadata } from "next";
import Link from "next/link";

import {
  ArrowRight,
  Heart,
  ShieldCheck,
  Sparkles,
  Headphones,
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

export default function AboutPage() {
  return (
    <div className="flex flex-col gap-16 py-8 md:py-12">
      <FadeIn>
        <section className="relative isolate flex min-h-[440px] flex-col justify-center overflow-hidden rounded-3xl bg-brand px-8 py-16 md:px-16">
          <div
            className="absolute inset-0 -z-20 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('/images/about/banner.jpg')",
            }}
          />

          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0a2b1e]/95 via-[#12402f]/70 to-transparent" />

          <div className="flex max-w-xl flex-col gap-6">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
              Notre histoire · Depuis 2014
            </span>

            <h1 className="text-white!">
              Bien plus que des mèches.
            </h1>

            <p className="leading-relaxed text-white/85">
              Une passion pour la beauté, une exigence
              de qualité et une expertise au service
              de chaque femme.
            </p>

            <Link href="/boutique" className="btn gold w-fit">
              Découvrir la collection
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </FadeIn>

      <section className="grid grid-cols-1! items-center gap-10 lg:grid-cols-2!">
        <FadeIn>
          <div
            role="img"
            aria-label="Mèches en Folie"
            className="aspect-[4/5] rounded-3xl bg-[#e3ece7] bg-cover bg-center"
            style={{
              backgroundImage:
                "url('/images/about/fondatrice.jpg')",
            }}
          />
        </FadeIn>

        <FadeIn delay={0.15}>
          <div className="flex flex-col gap-6">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#9a7945]">
              Notre parcours
            </span>

            <h2>L&apos;excellence capillaire au service de votre beauté.</h2>

            <p className="leading-relaxed text-[#52615a]">
              Depuis 2014, Mèches en Folie développe
              son expertise dans l&apos;univers capillaire.
            </p>

            <p className="leading-relaxed text-[#52615a]">
              Notre ambition est de proposer à chaque
              femme des produits qui lui permettent
              d&apos;affirmer son style, sa personnalité
              et sa confiance en elle.
            </p>

            <p className="leading-relaxed text-[#52615a]">
              Des mèches aux perruques, en passant par
              les frontales, closures et accessoires,
              notre collection accompagne toutes vos
              envies de beauté.
            </p>

            <Link href="/nos-boutiques" className="btn w-fit">
              Rencontrer notre équipe
              <ArrowRight size={18} />
            </Link>
          </div>
        </FadeIn>
      </section>

      <section className="grid grid-cols-3! gap-4 rounded-3xl bg-brand p-6 text-center text-white md:p-12">
        {[
          { value: "2014", label: "Notre histoire" },
          { value: "2", label: "Boutiques" },
          { value: "4", label: "Univers beauté" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col gap-2"
          >
            <strong className="text-3xl text-gold md:text-5xl">
              {stat.value}
            </strong>

            <span className="text-xs text-white/80 md:text-sm">
              {stat.label}
            </span>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#9a7945]">
            Nos engagements
          </span>

          <h2>Ce qui nous anime</h2>
        </div>

        <div className="grid grid-cols-2! gap-4 lg:grid-cols-4!">
          {values.map((value, index) => {
            const Icon = value.icon;

            return (
              <FadeIn
                key={value.title}
                delay={index * 0.08}
                className="h-full"
              >
                <div className="flex h-full flex-col items-center gap-4 rounded-2xl border border-[#d5dfd9] bg-white p-6 text-center">
                  <div className="flex size-14 items-center justify-center rounded-full bg-[#e3ece7]">
                    <Icon size={26} className="text-brand" />
                  </div>

                  <h3>{value.title}</h3>

                  <p className="muted">
                    {value.description}
                  </p>
                </div>
              </FadeIn>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col items-center gap-6 rounded-3xl bg-[#e3ece7] p-10 text-center">
        <h2>Votre beauté, votre signature.</h2>

        <Link href="/boutique" className="btn">
          Explorer notre collection
          <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  );
}