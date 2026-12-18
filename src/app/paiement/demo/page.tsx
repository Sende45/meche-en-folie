
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  FlaskConical,
  ArrowLeft,
  LockKeyhole,
  ReceiptText,
  Info,
} from "lucide-react";

import { confirmDemoPayment } from "@/app/actions/shop";
import { SubmitButton } from "@/components/SubmitButton";
import { FadeIn } from "@/components/animations/FadeIn";
import { isDemo } from "@/lib/payment";

export const metadata: Metadata = {
  title: "Paiement de démonstration",
  description: "Interface de simulation de paiement.",
  robots: {
    index: false,
    follow: false,
  },
};

type DemoPaymentProps = {
  searchParams: Promise<{
    transaction?: string | string[];
  }>;
};

export default async function DemoPayment({
  searchParams,
}: DemoPaymentProps) {
  const params = await searchParams;

  const transaction =
    typeof params.transaction === "string"
      ? params.transaction.trim()
      : "";

  if (!isDemo() || !transaction) {
    notFound();
  }

  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center gap-6 py-10">

      {/* INDICATEUR MODE TEST */}
      <FadeIn>
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-5 py-2 text-xs font-bold uppercase tracking-widest text-amber-800">
          <FlaskConical size={16} />
          Mode démonstration
        </div>
      </FadeIn>

      {/* INTERFACE DE PAIEMENT */}
      <FadeIn
        delay={0.1}
        className="w-full max-w-lg"
      >
        <div className="overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white shadow-lg">

          {/* EN-TÊTE */}
          <div className="relative isolate overflow-hidden bg-brand px-6 py-10 text-center text-white">

            <div
              aria-hidden="true"
              className="absolute -right-16 -top-16 -z-10 h-48 w-48 rounded-full bg-white/10"
            />

            <div
              aria-hidden="true"
              className="absolute -bottom-20 -left-16 -z-10 h-56 w-56 rounded-full bg-white/5"
            />

            <div className="flex flex-col items-center gap-4">

              <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-white/20 bg-white/10 backdrop-blur-md">
                <CreditCard
                  size={40}
                  strokeWidth={1.5}
                />
              </div>

              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
                Mèches en Folie
              </span>

              <h1 className="!text-3xl !text-white">
                Paiement de démonstration
              </h1>

              <p className="text-sm text-white/80">
                Environnement de test
              </p>

            </div>
          </div>

          {/* CONTENU */}
          <div className="flex flex-col gap-6 p-6 md:p-8">

            {/* AVERTISSEMENT */}
            <div
              role="note"
              className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4"
            >
              <Info
                size={22}
                className="shrink-0 text-amber-700"
              />

              <div className="flex flex-col gap-1">

                <strong className="text-sm text-amber-900">
                  Ceci est une simulation
                </strong>

                <p className="text-xs leading-relaxed text-amber-800">
                  Aucun argent ne sera débité.
                  Cette interface permet uniquement
                  de tester le parcours de commande.
                </p>

              </div>
            </div>

            {/* TRANSACTION */}
            <div className="flex flex-col gap-4 rounded-2xl border border-[#d5dfd9] bg-[#f6f8f6] p-5">

              <div className="flex items-center gap-3">
                <ReceiptText
                  size={22}
                  className="text-brand"
                />

                <h2 className="!m-0 !text-lg">
                  Transaction
                </h2>
              </div>

              <div className="h-px bg-[#d5dfd9]" />

              <div className="flex flex-col gap-2">

                <span className="muted">
                  Référence de transaction
                </span>

                <span className="break-all font-mono text-sm font-semibold text-brand">
                  {transaction}
                </span>

              </div>

              <div className="flex items-center justify-between gap-3">

                <span className="muted">
                  Environnement
                </span>

                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                  TEST
                </span>

              </div>

            </div>

            {/* EXPLICATION */}
            <div className="flex items-start gap-3">

              <CheckCircle2
                size={24}
                className="shrink-0 text-brand"
              />

              <div className="flex flex-col gap-1">

                <strong className="text-sm text-brand">
                  Simuler un paiement réussi
                </strong>

                <p className="muted">
                  Cette action déclenche le traitement
                  prévu pour un paiement de test réussi.
                </p>

              </div>
            </div>

            {/* FORMULAIRE */}
            <form
              action={confirmDemoPayment}
              className="form"
            >
              <input
                type="hidden"
                name="transaction"
                value={transaction}
              />

              <SubmitButton>
                Simuler un paiement réussi
              </SubmitButton>
            </form>

            {/* RETOUR */}
            <Link
              href="/panier"
              className="btn light full"
            >
              <ArrowLeft size={18} />
              Retour au panier
            </Link>

            <div className="h-px bg-[#d5dfd9]" />

            {/* INFORMATION */}
            <div className="flex items-center justify-center gap-2">

              <LockKeyhole
                size={16}
                className="text-brand"
              />

              <span className="text-xs text-[#52615a]">
                Aucune transaction bancaire réelle
              </span>

            </div>

          </div>
        </div>
      </FadeIn>

      {/* PIED DE PAGE */}
      <FadeIn delay={0.2}>
        <div className="flex flex-col items-center gap-2 text-center">

          <ShieldCheck
            size={24}
            className="text-brand"
          />

          <p className="text-xs text-[#52615a]">
            Mèches en Folie — Environnement de test
          </p>

        </div>
      </FadeIn>

    </section>
  );
}
