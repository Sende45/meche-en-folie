import type { Metadata } from "next";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  UserRound,
  UserRoundPlus,
  Phone,
  Mail,
  MapPin,
  Truck,
  Sparkles,
  ShoppingBag,
  PackageCheck,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

import { signup } from "@/app/actions/auth";
import { ActionForm } from "@/components/ActionForm";
import { CommuneSelect } from "@/components/CommuneSelect";
import { PasswordInput } from "@/components/PasswordInput";
import { FadeIn } from "@/components/animations/FadeIn";

export const metadata: Metadata = {
  title: "Créer mon compte",
  description:
    "Rejoignez l'univers Mèches en Folie et retrouvez toutes vos commandes.",
  robots: {
    index: false,
    follow: false,
  },
};

type SignupPageProps = {
  searchParams: Promise<{
    suite?: string | string[];
  }>;
};

export default async function SignupPage({
  searchParams,
}: SignupPageProps) {
  const params = await searchParams;

  const requestedSuite =
    typeof params.suite === "string"
      ? params.suite
      : "";

  const suite =
    requestedSuite.startsWith("/") &&
    !requestedSuite.startsWith("//") &&
    !requestedSuite.includes("\\") &&
    !/[\u0000-\u001F\u007F]/.test(requestedSuite)
      ? requestedSuite
      : "";

  return (
    <>
      {/* RETOUR */}
      <FadeIn>
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2 text-sm font-semibold"
        >
          <ArrowLeft size={18} />
          Retour à l'accueil
        </Link>
      </FadeIn>

      {/* CONTENEUR PRINCIPAL */}
      <section className="grid overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white grid-cols-1! lg:grid-cols-[0.9fr_1.1fr]!">

        {/* PARTIE VISUELLE */}
        <div className="relative isolate hidden min-h-full flex-col justify-end overflow-hidden bg-brand p-12 lg:flex">

          {/* PHOTO CLOUDINARY */}
          <div
            className="absolute inset-0 -z-10 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://res.cloudinary.com/lacnn0m0/image/upload/f_auto/q_auto/Screenshot_20261217_034819_Instagram.jpg')",
              backgroundPosition: "center 30%",
            }}
          />

          {/* DÉGRADÉ POUR LA LISIBILITÉ */}
          <div
            className="absolute inset-0 -z-10"
            style={{
              background:
                "linear-gradient(to top, rgba(10,43,30,0.98) 0%, rgba(18,64,47,0.80) 25%, rgba(18,64,47,0.35) 50%, transparent 85%)",
            }}
          />

          <FadeIn>
            <div className="relative z-10 flex flex-col gap-6">

              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white">
                <Sparkles size={16} />
                Join the beauty community
              </span>

              <h2 className="!text-5xl !text-white">
                Votre beauté.
                <br />
                Votre signature.
              </h2>

              <p className="max-w-md leading-relaxed text-white/80">
                Rejoignez l'univers Mèches en Folie
                et découvrez une nouvelle expérience
                shopping pensée pour vous.
              </p>

              <div className="h-px bg-white/20" />

              {/* AVANTAGES */}
              <div className="flex flex-col gap-5 text-white">

                <div className="flex items-center gap-3">
                  <ShoppingBag size={22} />
                  <span className="text-sm">
                    Commandez facilement en ligne
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <PackageCheck size={22} />
                  <span className="text-sm">
                    Suivez toutes vos commandes
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Truck size={22} />
                  <span className="text-sm">
                    Enregistrez votre adresse de livraison
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <UserRound size={22} />
                  <span className="text-sm">
                    Gérez votre espace personnel
                  </span>
                </div>

              </div>

            </div>
          </FadeIn>
        </div>

        {/* PARTIE INSCRIPTION */}
        <div className="flex items-center justify-center px-6 py-10 md:px-12 lg:px-16">

          <FadeIn
            delay={0.15}
            className="w-full max-w-xl"
          >
            <div className="flex flex-col gap-7">

              {/* INTRODUCTION */}
              <div className="flex flex-col gap-4">

                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e3ece7]">
                  <UserRoundPlus
                    size={30}
                    strokeWidth={1.5}
                    className="text-brand"
                  />
                </div>

                <span className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
                  Welcome to the family
                </span>

                <h1>Créer mon compte</h1>

                <p className="muted">
                  Quelques informations suffisent
                  pour rejoindre notre univers.
                </p>

              </div>

              {/* REPRISE DE COMMANDE */}
              {suite === "/commande" && (
                <div className="flex items-start gap-3 rounded-xl bg-[#e3ece7] p-4">

                  <ShoppingBag
                    size={20}
                    className="shrink-0 text-brand"
                  />

                  <p className="text-xs leading-relaxed text-brand">
                    Créez votre compte pour finaliser
                    votre commande. Votre panier
                    est conservé.
                  </p>

                </div>
              )}

              {/* FORMULAIRE */}
              <ActionForm
                action={signup}
                submit="Créer mon compte"
              >
                <input
                  type="hidden"
                  name="suite"
                  value={suite}
                />

                {/* INFORMATIONS PERSONNELLES */}
                <div className="mb-2 flex items-center gap-3">

                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                    1
                  </div>

                  <h2 className="!m-0 !text-lg">
                    Informations personnelles
                  </h2>

                </div>

                {/* NOM COMPLET */}
                <label htmlFor="name">
                  Nom complet
                </label>

                <div className="relative">

                  <UserRound
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#52615a]"
                  />

                  <input
                    id="name"
                    name="name"
                    autoComplete="name"
                    placeholder="Votre nom et prénom"
                    className="!pl-12"
                    required
                  />

                </div>

                {/* TÉLÉPHONE */}
                <label htmlFor="phone">
                  Téléphone (WhatsApp)
                </label>

                <div className="relative">

                  <Phone
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#52615a]"
                  />

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="07 00 00 00 00"
                    className="!pl-12"
                    required
                  />

                </div>

                <p className="muted !text-xs">
                  Ce numéro vous permettra de vous
                  connecter à votre compte.
                </p>

                {/* EMAIL */}
                <label htmlFor="email">
                  Adresse e-mail (facultatif)
                </label>

                <div className="relative">

                  <Mail
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#52615a]"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="exemple@email.com"
                    className="!pl-12"
                  />

                </div>

                {/* MOT DE PASSE */}
                <label htmlFor="password">
                  Mot de passe
                </label>

                <PasswordInput
                  id="password"
                  name="password"
                  autoComplete="new-password"
                  placeholder="Choisissez un mot de passe"
                  minLength={8}
                  required
                />

                <div className="flex items-center gap-2">

                  <CheckCircle2
                    size={15}
                    className="shrink-0 text-[#52615a]"
                  />

                  <span className="text-xs text-[#52615a]">
                    8 caractères minimum
                  </span>

                </div>

                <div className="my-3 h-px bg-[#d5dfd9]" />

                {/* INFORMATIONS DE LIVRAISON */}
                <div className="mb-2 flex items-center gap-3">

                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                    2
                  </div>

                  <h2 className="!m-0 !text-lg">
                    Informations de livraison
                  </h2>

                </div>

                <p className="muted !text-xs">
                  Renseignez votre adresse habituelle
                  pour faciliter vos prochaines commandes.
                </p>

                {/* COMMUNE */}
                <CommuneSelect />

                {/* POINT DE REPÈRE */}
                <label htmlFor="landmark">
                  Adresse et point de repère
                </label>

                <div className="relative">

                  <MapPin
                    size={19}
                    className="pointer-events-none absolute left-4 top-4 text-[#52615a]"
                  />

                  <textarea
                    id="landmark"
                    name="landmark"
                    autoComplete="street-address"
                    placeholder="Ex. Angré 7e tranche, près de la pharmacie"
                    rows={3}
                    className="!pl-12"
                    required
                  />

                </div>

                {/* INFORMATION */}
                <div className="flex items-start gap-3 rounded-xl bg-[#e3ece7] p-4">

                  <ShieldCheck
                    size={20}
                    className="shrink-0 text-brand"
                  />

                  <p className="text-xs leading-relaxed text-brand">
                    Ces informations sont utilisées
                    pour gérer votre compte et faciliter
                    la livraison de vos commandes.
                  </p>

                </div>

              </ActionForm>

              {/* SÉPARATEUR */}
              <div className="flex items-center gap-4">

                <div className="h-px flex-1 bg-[#d5dfd9]" />

                <span className="text-xs text-[#52615a]">
                  Déjà cliente ?
                </span>

                <div className="h-px flex-1 bg-[#d5dfd9]" />

              </div>

              {/* CONNEXION */}
              <Link
                href={
                  suite
                    ? `/connexion?suite=${encodeURIComponent(suite)}`
                    : "/connexion"
                }
                className="btn light full"
              >
                Me connecter
                <ArrowRight size={18} />
              </Link>

            </div>
          </FadeIn>
        </div>
      </section>
    </>
  );
}