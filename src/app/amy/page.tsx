import type { Metadata } from "next";
import Link from "next/link";

import {
  ArrowLeft,
  Sparkles,
  Camera,
  ScanFace,
  WandSparkles,
  ShoppingBag,
  ShieldCheck,
} from "lucide-react";

import { FadeIn } from "@/components/animations/FadeIn";
import { AmyAssistant } from "@/components/AmyAssistant";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Amy — Votre conseillère beauté IA",
  description:
    "Découvrez Amy, votre conseillère beauté intelligente. Trouvez les mèches et perruques adaptées à votre style.",
};

export default async function AmyPage() {
  const user = await getUser();

  return (
    <div className="flex flex-col gap-10 py-8 md:py-14">

      <Link
        href="/"
        className="inline-flex w-fit items-center gap-2 text-sm font-semibold"
      >
        <ArrowLeft size={18} />
        Retour à l&apos;accueil
      </Link>

      {/* BANNIÈRE AMY */}
      <FadeIn>
        <section
          className="relative isolate overflow-hidden rounded-3xl px-6 py-14 text-center md:px-12 md:py-20"
          style={{
            background:
              "radial-gradient(ellipse at 50% 0%, #28654b 0%, #12402f 55%, #0a2b1e 100%)",
          }}
        >

          <div
            aria-hidden="true"
            className="absolute -left-20 -top-20 -z-10 size-80 rounded-full border border-gold/20"
          />

          <div
            aria-hidden="true"
            className="absolute -bottom-32 -right-20 -z-10 size-96 rounded-full border border-gold/20"
          />

          <div className="mx-auto flex max-w-3xl flex-col items-center gap-5">

            <div className="flex size-24 items-center justify-center rounded-full border border-gold/50 bg-white/10">

              <ScanFace
                size={46}
                className="text-gold motion-safe:animate-pulse"
              />

            </div>

            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em] text-gold">
              <Sparkles size={16} />
              Mèches en Folie · Beauty Tech
            </span>

            <h1 className="text-white!">
              Hello, moi c&apos;est Amy.
            </h1>

            <p className="max-w-xl text-lg leading-relaxed text-white/80">
              Votre beauté, votre style, mes conseils.
              Ensemble, trouvons votre prochaine coiffure.
            </p>

          </div>
        </section>
      </FadeIn>

      {/* COMMENT ÇA MARCHE */}
      <div className="grid grid-cols-1! gap-4 sm:grid-cols-2! lg:grid-cols-4!">

        {[
          {
            icon: Camera,
            title: "Votre photo",
            text: "Prenez ou importez un selfie.",
          },
          {
            icon: ScanFace,
            title: "Mes conseils",
            text: "Découvrez les styles adaptés à vos préférences.",
          },
          {
            icon: WandSparkles,
            title: "Essayage virtuel",
            text: "Comparez plusieurs coiffures.",
          },
          {
            icon: ShoppingBag,
            title: "Votre sélection",
            text: "Retrouvez les produits disponibles.",
          },
        ].map((step, index) => (
          <FadeIn
            key={step.title}
            delay={index * 0.1}
            className="h-full"
          >
            <div className="flex h-full flex-col items-center gap-4 rounded-2xl border border-[#d5dfd9] bg-white p-6 text-center">

              <div className="flex size-14 items-center justify-center rounded-full bg-[#e3ece7]">
                <step.icon size={26} className="text-brand" />
              </div>

              <strong className="text-brand">
                {step.title}
              </strong>

              <p className="muted">{step.text}</p>

            </div>
          </FadeIn>
        ))}

      </div>

      {/* ASSISTANTE */}
      {user ? (
        <AmyAssistant />
      ) : (
        <FadeIn>
          <section className="flex flex-col items-center gap-5 rounded-3xl border border-[#d5dfd9] bg-white p-10 text-center">

            <ScanFace size={48} className="text-brand" />

            <h2>Rencontrez votre conseillère beauté.</h2>

            <p className="muted max-w-lg">
              Connectez-vous à votre espace personnel
              pour bénéficier des conseils personnalisés
              et des essayages virtuels d&apos;Amy.
            </p>

            <Link href="/compte" className="btn">
              Accéder à mon compte
            </Link>

          </section>
        </FadeIn>
      )}

      {/* CONFIDENTIALITÉ */}
      <div className="flex items-start gap-4 rounded-2xl bg-[#e3ece7] p-6">

        <ShieldCheck
          size={28}
          className="shrink-0 text-brand"
        />

        <div className="flex flex-col gap-2">
          <strong className="text-brand">
            Votre photo vous appartient.
          </strong>

          <p className="text-sm leading-relaxed text-[#52615a]">
            Votre photo est transmise au service IA uniquement
            lorsque vous demandez une analyse ou un essayage.
            Notre application ne l&apos;enregistre pas dans sa
            base de données. Le prestataire IA peut appliquer
            ses propres règles de conservation.
            Les simulations sont indicatives.
          </p>
        </div>

      </div>

    </div>
  );
}