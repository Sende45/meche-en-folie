import { PaymentMethods } from "@/components/PaymentMethods";
import { getEnabledPaymentMethods } from "@/lib/payment-methods";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

import {
  ShoppingBag,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Truck,
  ShieldCheck,
  PackageCheck,
  ImageOff,
  LockKeyhole,
  Headphones,
} from "lucide-react";

import { getCart } from "@/lib/cart";
import { fcfa } from "@/lib/format";
import { FadeIn } from "@/components/animations/FadeIn";
import { CartQuantity } from "@/components/CartQuantity";

export const metadata: Metadata = {
  title: "Mon panier",
  description: "Retrouvez votre sélection Mèches en Folie.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function CartPage() {
  const { items, subtotal } = await getCart();

  const totalQuantity = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <div className="mx-auto flex w-full max-w-[1440px] min-w-0 flex-col gap-8 py-8 md:gap-12 md:py-12">

      {/* FIL D'ARIANE */}

      <FadeIn>
        <nav
          aria-label="Fil d'Ariane"
          className="flex flex-wrap items-center gap-2 text-xs text-[#52615a]"
        >
          <Link href="/">Accueil</Link>

          <ChevronRight size={13} />

          <Link href="/boutique">Boutique</Link>

          <ChevronRight size={13} />

          <span className="font-semibold text-brand">
            Mon panier
          </span>
        </nav>
      </FadeIn>

      {/* PARCOURS DE COMMANDE */}

      <FadeIn>
        <div className="mx-auto flex w-full max-w-xl items-center justify-center gap-3 md:gap-6">

          <div className="flex items-center gap-2">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#123f30] text-xs font-semibold text-white">
              1
            </span>

            <span className="text-xs font-semibold text-brand md:text-sm">
              Panier
            </span>
          </div>

          <div className="h-px flex-1 bg-[#c5a572]" />

          <div className="flex items-center gap-2">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#d5dfd9] bg-white text-xs text-[#52615a]">
              2
            </span>

            <span className="text-xs text-[#52615a] md:text-sm">
              Livraison
            </span>
          </div>

          <div className="h-px flex-1 bg-[#d5dfd9]" />

          <div className="flex items-center gap-2">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#d5dfd9] bg-white text-xs text-[#52615a]">
              3
            </span>

            <span className="text-xs text-[#52615a] md:text-sm">
              Paiement
            </span>
          </div>

        </div>
      </FadeIn>

      {/* EN-TÊTE DU PANIER */}

      <FadeIn delay={0.05}>
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#d5dfd9] pb-8">

          <div className="flex flex-col gap-3">

            <span className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#9a7945]">
              Your beauty selection
            </span>

            <h1 className="!m-0 !text-4xl md:!text-5xl lg:!text-6xl">
              Mon panier
            </h1>

            <p className="text-sm text-[#52615a]">
              {totalQuantity} article
              {totalQuantity !== 1 ? "s" : ""}
              {" dans votre sélection"}
            </p>

          </div>

          <Link
            href="/boutique"
            className="inline-flex items-center gap-3 border-b border-[#c5a572] pb-2 text-sm font-semibold text-brand transition-colors hover:text-[#9a7945]"
          >
            <ArrowLeft size={17} />
            Continuer mes achats
          </Link>

        </div>
      </FadeIn>

      {/* PANIER VIDE */}

      {items.length === 0 ? (
        <FadeIn>
          <section className="flex min-h-[450px] flex-col items-center justify-center gap-6 rounded-3xl border border-[#d5dfd9] bg-white px-6 py-16 text-center">

            <div className="flex size-28 items-center justify-center rounded-full bg-[#f0f4f1]">

              <ShoppingBag
                size={48}
                strokeWidth={1.2}
                className="text-brand"
              />

            </div>

            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#9a7945]">
              Votre prochain look vous attend
            </span>

            <h2 className="!text-3xl">
              Votre panier est encore vide.
            </h2>

            <p className="max-w-md text-sm leading-relaxed text-[#52615a]">
              Découvrez notre collection et trouvez
              les modèles qui révèlent votre beauté
              et votre personnalité.
            </p>

            <Link
              href="/boutique"
              className="inline-flex items-center justify-center gap-3 rounded-full bg-[#123f30] px-8 py-4 text-sm font-semibold !text-white transition-colors hover:bg-[#205640]"
            >
              Découvrir la collection
              <ArrowRight size={18} />
            </Link>

          </section>
        </FadeIn>
      ) : (

        /* CONTENU PRINCIPAL */

        <div className="grid w-full min-w-0 !grid-cols-1 items-start gap-8 lg:!grid-cols-[minmax(0,1.85fr)_minmax(300px,1fr)] xl:gap-12">

          {/* COLONNE ARTICLES */}

          <section className="flex min-w-0 flex-col gap-5">

            <FadeIn>
              <div className="flex items-center justify-between gap-4">

                <h2 className="!m-0 !font-sans !text-lg !font-semibold text-brand">
                  Votre sélection
                </h2>

                <span className="text-xs text-[#52615a]">
                  {totalQuantity} article
                  {totalQuantity !== 1 ? "s" : ""}
                </span>

              </div>
            </FadeIn>

            {items.map(({ variant, quantity }, index) => (
              <FadeIn
                key={variant.id}
                delay={Math.min(index * 0.08, 0.4)}
                className="w-full min-w-0"
              >
                <article className="w-full min-w-0 rounded-2xl border border-[#d5dfd9] bg-white p-4 transition-shadow duration-300 hover:shadow-md md:p-6">

                  <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-start md:gap-6">

                    {/* PHOTO DU PRODUIT */}

                    <Link
                      href={`/produit/${variant.product.id}`}
                      className="relative aspect-square w-full shrink-0 overflow-hidden rounded-xl border border-[#edf0ed] bg-white sm:w-36 xl:w-44"
                    >
                      {variant.product.imageUrl ? (
                        <Image
                          src={variant.product.imageUrl}
                          alt={variant.product.name}
                          fill
                          sizes="(max-width: 639px) 90vw, (max-width: 1279px) 144px, 176px"
                          className="!object-contain object-center"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-[#f0f4f1]">
                          <ImageOff
                            size={30}
                            strokeWidth={1.3}
                            className="text-brand/40"
                          />
                        </div>
                      )}
                    </Link>

                    {/* INFORMATIONS DU PRODUIT */}

                    <div className="flex min-w-0 flex-1 flex-col gap-4">

                      <div className="flex min-w-0 flex-col gap-2">

                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7945]">
                          Mèches en Folie
                        </span>

                        <Link
                          href={`/produit/${variant.product.id}`}
                          className="break-words text-base font-semibold leading-relaxed text-brand hover:underline md:text-lg"
                        >
                          {variant.product.name}
                        </Link>

                        <span className="w-fit rounded-full bg-[#f0f4f1] px-3 py-1.5 text-[11px] font-medium text-brand">
                          {variant.label}
                        </span>

                      </div>

                      {/* PRIX UNITAIRE */}

                      <p className="text-xs text-[#52615a]">
                        Prix unitaire :{" "}
                        <span className="whitespace-nowrap font-medium">
                          {fcfa(variant.price)}
                        </span>
                      </p>

                      <div className="h-px w-full bg-[#edf0ed]" />

                      {/* QUANTITÉ ET TOTAL */}

                      <div className="flex flex-wrap items-end justify-between gap-4">

                        <div className="flex min-w-0 flex-col gap-2">

                          <span className="text-[10px] font-semibold uppercase tracking-widest text-[#52615a]">
                            Quantité
                          </span>

                          <CartQuantity
                            variantId={variant.id}
                            quantity={quantity}
                            stock={variant.stock}
                          />

                        </div>

                        <div className="flex flex-col gap-1 sm:text-right">

                          <span className="text-[10px] font-medium uppercase tracking-widest text-[#52615a]">
                            Total article
                          </span>

                          <strong className="whitespace-nowrap text-lg font-bold text-brand xl:text-xl">
                            {fcfa(Number(variant.price) * quantity)}
                          </strong>

                        </div>

                      </div>

                    </div>
                  </div>
                </article>
              </FadeIn>
            ))}

            {/* CONTINUER LES ACHATS */}

            <FadeIn>
              <Link
                href="/boutique"
                className="inline-flex w-fit items-center gap-3 py-3 text-sm font-semibold text-brand transition-colors hover:text-[#9a7945]"
              >
                <ArrowLeft size={18} />
                Ajouter d'autres articles
              </Link>
            </FadeIn>

            {/* MESSAGE DE MARQUE */}

            <FadeIn delay={0.15}>
              <div className="relative isolate overflow-hidden rounded-2xl bg-[#123f30] px-6 py-8 md:px-8">

                <div
                  aria-hidden="true"
                  className="absolute -right-12 -top-20 -z-10 size-64 rounded-full border border-white/10"
                />

                <div
                  aria-hidden="true"
                  className="absolute -bottom-28 -right-20 -z-10 size-80 rounded-full border border-white/10"
                />

                <div className="flex flex-col gap-3">

                  <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#c5a572]">
                    The beauty experience
                  </span>

                  <h3 className="!m-0 !text-2xl !text-white">
                    La qualité au meilleur prix.
                  </h3>

                  <p className="max-w-md text-xs leading-relaxed text-white/75 md:text-sm">
                    Une sélection pensée pour révéler
                    votre personnalité et sublimer
                    chacun de vos looks.
                  </p>

                </div>
              </div>
            </FadeIn>

          </section>

          {/* COLONNE RÉCAPITULATIF */}

          <aside className="w-full min-w-0 lg:sticky lg:top-28">

            <FadeIn delay={0.2} className="w-full min-w-0">

              <section className="flex w-full min-w-0 flex-col gap-6 rounded-2xl border border-[#d5dfd9] bg-white p-6 shadow-sm xl:p-8">

                {/* TITRE */}

                <div className="flex flex-col gap-3">

                  <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#9a7945]">
                    Order summary
                  </span>

                  <h2 className="!m-0 !text-2xl xl:!text-3xl">
                    Votre commande
                  </h2>

                </div>

                <div className="h-px bg-[#d5dfd9]" />

                {/* DÉTAILS DE LA COMMANDE */}

                <div className="flex flex-col gap-5">

                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">

                    <span className="text-[#52615a]">
                      Articles ({totalQuantity})
                    </span>

                    <strong className="whitespace-nowrap font-semibold text-brand">
                      {fcfa(subtotal)}
                    </strong>

                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">

                    <span className="text-[#52615a]">
                      Livraison
                    </span>

                    <span className="text-right text-xs text-[#52615a]">
                      Calculée à la commande
                    </span>

                  </div>

                </div>

                {/* TOTAL PROVISOIRE */}

                <div className="flex flex-col gap-3 rounded-xl bg-[#f3f6f3] p-5">

                  <span className="text-xs font-medium text-[#52615a]">
                    Total provisoire
                  </span>

                  <strong className="whitespace-nowrap text-2xl font-bold text-brand xl:text-3xl">
                    {fcfa(subtotal)}
                  </strong>

                  <span className="text-[11px] leading-relaxed text-[#52615a]">
                    Hors frais de livraison
                  </span>

                </div>

                {/* BOUTON COMMANDER */}

                <Link
                  href="/commande"
                  className="group flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-[#123f30] px-4 py-4 text-center text-sm font-semibold !text-white transition-all duration-300 hover:bg-[#205640] hover:shadow-lg"
                >
                  <LockKeyhole
                    size={17}
                    className="shrink-0"
                  />

                  <span>Commander</span>

                  <ArrowRight
                    size={18}
                    className="shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>

                <div className="rounded-xl border border-[#d5dfd9] bg-white p-4">
                  <PaymentMethods enabledMethods={getEnabledPaymentMethods()} />
                </div>

                {/* INFORMATION COMPTE */}

                <p className="text-center text-xs leading-relaxed text-[#52615a]">
                  Un compte est nécessaire pour commander.
                  Votre panier est conservé.
                </p>

                <div className="h-px bg-[#d5dfd9]" />

                {/* RÉASSURANCE */}

                <div className="flex flex-col gap-4">

                  <div className="flex items-center gap-3">

                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f0f4f1]">
                      <ShieldCheck
                        size={18}
                        strokeWidth={1.6}
                        className="text-brand"
                      />
                    </div>

                    <span className="text-xs font-medium text-[#52615a]">
                      Commande depuis votre espace personnel
                    </span>

                  </div>

                  <div className="flex items-center gap-3">

                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f0f4f1]">
                      <Truck
                        size={18}
                        strokeWidth={1.6}
                        className="text-brand"
                      />
                    </div>

                    <span className="text-xs font-medium text-[#52615a]">
                      Livraison à Abidjan
                    </span>

                  </div>

                  <div className="flex items-center gap-3">

                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f0f4f1]">
                      <PackageCheck
                        size={18}
                        strokeWidth={1.6}
                        className="text-brand"
                      />
                    </div>

                    <span className="text-xs font-medium text-[#52615a]">
                      Suivi de votre commande
                    </span>

                  </div>

                </div>

              </section>

            </FadeIn>

          </aside>

        </div>
      )}

      {/* LES AVANTAGES MÈCHES EN FOLIE */}

      <FadeIn delay={0.25}>
        <section className="grid !grid-cols-1 gap-8 border-y border-[#d5dfd9] py-10 sm:!grid-cols-2 lg:!grid-cols-4">

          {[
            {
              icon: ShoppingBag,
              title: "Une sélection soignée",
              text: "Trouvez le style qui vous ressemble.",
            },

            {
              icon: PackageCheck,
              title: "Suivi de commande",
              text: "Retrouvez vos commandes en ligne.",
            },

            {
              icon: Truck,
              title: "Livraison à Abidjan",
              text: "Recevez votre sélection chez vous.",
            },
            
            {
              icon: Headphones,
              title: "À votre écoute",
              text: "Des conseils pour chaque beauté.",
            },
          ].map((service) => {
            const Icon = service.icon;

            return (
              <div
                key={service.title}
                className="flex flex-col items-center gap-3 px-3 text-center"
              >

                <Icon
                  size={28}
                  strokeWidth={1.4}
                  className="text-[#9a7945]"
                />

                <h3 className="!m-0 !font-sans !text-sm !font-semibold text-brand">
                  {service.title}
                </h3>

                <p className="text-xs leading-relaxed text-[#52615a]">
                  {service.text}
                </p>

              </div>
            );
          })}

        </section>
      </FadeIn>

    </div>
  );
}
