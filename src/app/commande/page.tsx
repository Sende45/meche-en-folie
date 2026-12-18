
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";

import {
  ArrowLeft,
  ChevronRight,
  MapPin,
  UserRound,
  Phone,
  CreditCard,
  ShieldCheck,
  ShoppingBag,
  Check,
  Truck,
  LockKeyhole,
  ImageOff,
} from "lucide-react";

import { placeOrder } from "@/app/actions/shop";
import { ActionForm } from "@/components/ActionForm";
import { DeliveryTotal } from "@/components/DeliveryTotal";
import { FadeIn } from "@/components/animations/FadeIn";

import { requireUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import { fcfa } from "@/lib/format";

export const metadata: Metadata = {
  title: "Livraison et paiement",
  description: "Finalisez votre commande Mèches en Folie.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function CheckoutPage() {
  const user = await requireUser("/commande");
  const { items, subtotal } = await getCart();

  if (items.length === 0) {
    redirect("/panier");
  }

  const totalQuantity = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <>
      {/* FIL D'ARIANE */}
      <FadeIn>
        <nav
          aria-label="Fil d'Ariane"
          className="flex flex-wrap items-center gap-2 text-xs text-[#52615a]"
        >
          <Link href="/">Accueil</Link>
          <ChevronRight size={14} />

          <Link href="/panier">Panier</Link>
          <ChevronRight size={14} />

          <span className="font-semibold text-brand">
            Commande
          </span>
        </nav>
      </FadeIn>

      {/* TITRE */}
      <FadeIn>
        <div className="flex flex-col gap-3">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
            Your beauty journey
          </span>

          <h1>Finaliser ma commande</h1>

          <p className="muted">
            Vous êtes à quelques instants de votre
            prochain look.
          </p>
        </div>
      </FadeIn>

      {/* ÉTAPES DE COMMANDE */}
      <FadeIn delay={0.1}>
        <section
          aria-label="Étapes de commande"
          className="flex items-center justify-between gap-2 rounded-2xl border border-[#d5dfd9] bg-white p-4 md:p-6"
        >
          <div className="flex flex-col items-center gap-2 md:flex-row">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white">
              <Check size={20} />
            </div>

            <span className="text-xs font-semibold text-brand">
              Panier
            </span>
          </div>

          <div className="h-px flex-1 bg-brand" />

          <div
            aria-current="step"
            className="flex flex-col items-center gap-2 md:flex-row"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white ring-4 ring-[#e3ece7]">
              <Truck size={20} />
            </div>

            <span className="text-xs font-bold text-brand">
              Livraison
            </span>
          </div>

          <div className="h-px flex-1 bg-[#d5dfd9]" />

          <div className="flex flex-col items-center gap-2 md:flex-row">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e3ece7] text-brand">
              <CreditCard size={20} />
            </div>

            <span className="text-xs font-semibold text-[#52615a]">
              Paiement
            </span>
          </div>
        </section>
      </FadeIn>

      {/* CONTENU PRINCIPAL */}
      <div className="grid items-start gap-8 !grid-cols-1 lg:!grid-cols-[1.4fr_1fr]">

        {/* FORMULAIRE DE COMMANDE */}
        <section className="flex min-w-0 flex-col gap-6">

          <FadeIn delay={0.15}>
            <div className="rounded-3xl border border-[#d5dfd9] bg-white p-5 shadow-sm md:p-8">

              <div className="mb-8 flex items-center gap-4">
                <div className="rounded-2xl bg-[#e3ece7] p-4">
                  <MapPin
                    size={26}
                    className="text-brand"
                  />
                </div>

                <div>
                  <h2 className="!m-0 !text-xl">
                    Informations de livraison
                  </h2>

                  <p className="muted mt-1">
                    Où devons-nous livrer votre commande ?
                  </p>
                </div>
              </div>

              <ActionForm
                action={placeOrder}
                submit="Continuer vers le paiement"
              >
                {/* DESTINATAIRE */}
                <label htmlFor="recipient">
                  Nom du destinataire
                </label>

                <div className="relative">
                  <UserRound
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#52615a]"
                  />

                  <input
                    id="recipient"
                    name="recipient"
                    defaultValue={user.name ?? ""}
                    placeholder="Nom et prénom"
                    autoComplete="name"
                    className="!pl-12"
                    required
                  />
                </div>

                {/* TÉLÉPHONE */}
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
                    defaultValue={user.phone ?? ""}
                    placeholder="+225 07 00 00 00 00"
                    autoComplete="tel"
                    className="!pl-12"
                    required
                  />
                </div>

                <p className="muted !text-xs">
                  Ce numéro permettra au livreur de vous
                  contacter.
                </p>

                {/* ADRESSE */}
                <label htmlFor="landmark">
                  Adresse et point de repère
                </label>

                <textarea
                  id="landmark"
                  name="landmark"
                  defaultValue={user.landmark ?? ""}
                  placeholder="Quartier, rue, bâtiment, point de repère..."
                  autoComplete="street-address"
                  rows={3}
                  required
                />

                <div className="h-px bg-[#d5dfd9]" />

                {/* COMMUNE ET TOTAL */}
                <div className="flex items-center gap-3">
                  <Truck
                    size={22}
                    className="text-brand"
                  />

                  <h3 className="!text-lg">
                    Livraison et montant total
                  </h3>
                </div>

                <DeliveryTotal
                  subtotal={subtotal}
                  commune={user.commune}
                />

                <div className="h-px bg-[#d5dfd9]" />

                {/* MOYENS DE PAIEMENT */}
                <div className="flex flex-col gap-4">

                  <div className="flex items-center gap-3">
                    <CreditCard
                      size={22}
                      className="text-brand"
                    />

                    <h3 className="!text-lg">
                      Moyens de paiement
                    </h3>
                  </div>

                  <p className="muted">
                    Choisissez votre moyen de paiement
                    lors de la prochaine étape.
                  </p>

                  <div className="flex flex-wrap gap-2">

                    <span className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-bold text-sky-600">
                      Wave
                    </span>

                    <span className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-bold text-orange-600">
                      Orange Money
                    </span>

                    <span className="rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm font-bold text-yellow-800">
                      MTN MoMo
                    </span>

                    <span className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700">
                      Moov Money
                    </span>

                    <span className="inline-flex items-center gap-2 rounded-xl border border-[#d5dfd9] bg-[#f6f8f6] px-4 py-3 text-sm font-bold text-brand">
                      <CreditCard size={18} />
                      Carte bancaire
                    </span>

                  </div>

                  <div className="flex items-start gap-3 rounded-xl bg-[#e3ece7] p-4">
                    <LockKeyhole
                      size={20}
                      className="shrink-0 text-brand"
                    />

                    <p className="text-xs leading-relaxed text-brand">
                      Le paiement sera effectué à
                      l'étape suivante.
                    </p>
                  </div>

                </div>
              </ActionForm>
            </div>
          </FadeIn>

          <Link
            href="/panier"
            className="inline-flex items-center gap-2 text-sm font-semibold"
          >
            <ArrowLeft size={18} />
            Modifier mon panier
          </Link>

        </section>

        {/* RÉCAPITULATIF DE COMMANDE */}
        <aside className="lg:sticky lg:top-28">
          <FadeIn delay={0.25}>
            <section className="flex flex-col gap-6 rounded-3xl border border-[#d5dfd9] bg-white p-5 shadow-sm md:p-8">

              <div className="flex items-center gap-3">
                <ShoppingBag
                  size={25}
                  className="text-brand"
                />

                <div>
                  <h2 className="!m-0 !text-xl">
                    Votre sélection
                  </h2>

                  <p className="muted mt-1">
                    {totalQuantity} article
                    {totalQuantity !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-5">
                {items.map(({ variant, quantity }) => (
                  <article
                    key={variant.id}
                    className="flex items-start gap-4"
                  >
                    {/* PHOTO */}
                    <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#e3ece7]">
                      {variant.product.imageUrl ? (
                        <Image
                          src={variant.product.imageUrl}
                          alt={variant.product.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <ImageOff
                            size={24}
                            className="text-brand"
                          />
                        </div>
                      )}

                      <span className="absolute right-1 top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-brand px-1 text-xs font-bold text-white">
                        {quantity}
                      </span>
                    </div>

                    {/* INFORMATIONS */}
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <Link
                        href={`/produit/${variant.product.id}`}
                        className="text-sm font-bold text-brand"
                      >
                        {variant.product.name}
                      </Link>

                      <span className="muted">
                        {variant.label}
                      </span>

                      <span className="text-xs text-[#52615a]">
                        {quantity} × {fcfa(variant.price)}
                      </span>

                      <strong className="text-brand">
                        {fcfa(Number(variant.price) * quantity)}
                      </strong>
                    </div>
                  </article>
                ))}
              </div>

              <div className="h-px bg-[#d5dfd9]" />

              <div className="flex justify-between gap-4">
                <span className="muted">
                  Sous-total
                </span>

                <strong className="text-xl text-brand">
                  {fcfa(subtotal)}
                </strong>
              </div>

              <p className="muted !text-xs">
                Les frais de livraison et le montant
                final sont affichés dans le formulaire.
              </p>

              <div className="h-px bg-[#d5dfd9]" />

              <div className="flex flex-col gap-4">

                <div className="flex items-center gap-3">
                  <ShieldCheck
                    size={22}
                    className="shrink-0 text-brand"
                  />

                  <span className="text-xs font-medium">
                    Commande depuis votre espace personnel
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Truck
                    size={22}
                    className="shrink-0 text-brand"
                  />

                  <span className="text-xs font-medium">
                    Livraison à votre adresse
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <ShoppingBag
                    size={22}
                    className="shrink-0 text-brand"
                  />

                  <span className="text-xs font-medium">
                    Suivi de votre commande en ligne
                  </span>
                </div>

              </div>

            </section>
          </FadeIn>
        </aside>

      </div>
    </>
  );
}
