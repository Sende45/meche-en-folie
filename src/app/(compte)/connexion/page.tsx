
import type { Metadata } from "next";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  Phone,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  UserRound,
  ShoppingBag,
  PackageCheck,
} from "lucide-react";

import { login } from "@/app/actions/auth";
import { ActionForm } from "@/components/ActionForm";
import { PasswordInput } from "@/components/PasswordInput";
import { FadeIn } from "@/components/animations/FadeIn";

export const metadata: Metadata = {
  title: "Connexion",
  description:
    "Connectez-vous à votre espace personnel Mèches en Folie.",
  robots: {
    index: false,
    follow: false,
  },
};

type LoginPageProps = {
  searchParams: Promise<{
    suite?: string | string[];
  }>;
};

export default async function LoginPage({
  searchParams,
}: LoginPageProps) {
  const params = await searchParams;

  const requestedSuite =
    typeof params.suite === "string"
      ? params.suite
      : "";

  const suite =
    requestedSuite.startsWith("/") &&
    !requestedSuite.startsWith("//") &&
    !requestedSuite.includes("\\")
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
      <section className="grid min-h-[650px] overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white !grid-cols-1 lg:!grid-cols-2">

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
                "linear-gradient(to top, rgba(10,43,30,0.98) 0%, rgba(18,64,47,0.65) 35%, rgba(18,64,47,0.10) 70%, transparent 100%)",
            }}
          />

          <FadeIn>
            <div className="flex flex-col gap-6">

              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white">
                <Sparkles size={16} />
                Your beauty. Your rules.
              </span>

              <h2 className="!text-5xl !text-white">
                La beauté commence avec vous.
              </h2>

              <p className="max-w-md leading-relaxed text-white/80">
                Retrouvez vos commandes et profitez
                pleinement de votre expérience
                Mèches en Folie.
              </p>

              <div className="h-px bg-white/20" />

              <div className="flex flex-wrap gap-6 text-white">

                <div className="flex items-center gap-2">
                  <ShoppingBag size={20} />
                  <span className="text-xs">
                    Mes achats
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <PackageCheck size={20} />
                  <span className="text-xs">
                    Mes commandes
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <UserRound size={20} />
                  <span className="text-xs">
                    Mon profil
                  </span>
                </div>

              </div>
            </div>
          </FadeIn>
        </div>

        {/* FORMULAIRE DE CONNEXION */}
        <div className="flex items-center justify-center px-6 py-12 md:px-12 lg:px-16">

          <FadeIn
            delay={0.15}
            className="w-full max-w-md"
          >
            <div className="flex flex-col gap-7">

              {/* INTRODUCTION */}
              <div className="flex flex-col gap-4">

                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e3ece7]">
                  <UserRound
                    size={30}
                    strokeWidth={1.5}
                    className="text-brand"
                  />
                </div>

                <span className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
                  Welcome back
                </span>

                <h1>Heureuse de vous retrouver.</h1>

                <p className="muted">
                  Connectez-vous pour accéder à votre
                  espace personnel.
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
                    Connectez-vous pour finaliser votre
                    commande. Votre panier est conservé.
                  </p>

                </div>
              )}

              {/* FORMULAIRE */}
              <ActionForm
                action={login}
                submit="Se connecter"
              >
                <input
                  type="hidden"
                  name="suite"
                  value={suite}
                />

                {/* TELEPHONE */}
                <label htmlFor="phone">
                  Numéro de téléphone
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

                {/* MOT DE PASSE */}
                <label htmlFor="password">
                  Mot de passe
                </label>

                <PasswordInput
                  id="password"
                  name="password"
                  autoComplete="current-password"
                  placeholder="Votre mot de passe"
                  required
                />

              </ActionForm>

              {/* SEPARATEUR */}
              <div className="flex items-center gap-4">
                <div className="h-px flex-1 bg-[#d5dfd9]" />

                <span className="text-xs text-[#52615a]">
                  Nouvelle cliente ?
                </span>

                <div className="h-px flex-1 bg-[#d5dfd9]" />
              </div>

              {/* INSCRIPTION */}
              <Link
                href={
                  suite
                    ? `/inscription?suite=${encodeURIComponent(suite)}`
                    : "/inscription"
                }
                className="btn light full"
              >
                Créer mon compte
                <ArrowRight size={18} />
              </Link>

              {/* INFORMATION */}
              <div className="flex items-center justify-center gap-2">

                <ShieldCheck
                  size={16}
                  className="text-brand"
                />

                <span className="text-xs text-[#52615a]">
                  Accès à votre espace personnel
                </span>

              </div>

            </div>
          </FadeIn>
        </div>
      </section>
    </>
  );
}
