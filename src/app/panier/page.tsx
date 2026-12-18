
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
    <>
      {/* FIL D'ARIANE */}
      <FadeIn>
        <nav
          aria-label="Fil d'Ariane"
          className="flex items-center gap-2 text-xs text-[#52615a]"
        >
          <Link href="/">Accueil</Link>
          <ChevronRight size={14} />
          <Link href="/boutique">Boutique</Link>
          <ChevronRight size={14} />
          <span className="font-semibold text-brand">
            Mon panier
          </span>
        </nav>
      </FadeIn>

      {/* TITRE */}
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
              Your beauty selection
            </span>

            <h1 className="mt-3">Mon panier</h1>

            <p className="muted mt-2">
              {totalQuantity} article
              {totalQuantity !== 1 ? "s" : ""}
              {" dans votre panier"}
            </p>
          </div>

          <Link
            href="/boutique"
            className="inline-flex items-center gap-2 text-sm font-semibold"
          >
            <ArrowLeft size={18} />
            Continuer mes achats
          </Link>
        </div>
      </FadeIn>

      {/* PANIER VIDE */}
      {items.length === 0 ? (
        <FadeIn>
          <section className="flex min-h-[450px] flex-col items-center justify-center gap-6 rounded-3xl border border-[#d5dfd9] bg-white p-8 text-center">

            <div className="rounded-full bg-[#e3ece7] p-8">
              <ShoppingBag
                size={56}
                strokeWidth={1.3}
                className="text-brand"
              />
            </div>

            <h2>Votre panier est encore vide.</h2>

            <p className="muted max-w-md">
              Votre prochain look vous attend.
              Découvrez notre collection et trouvez
              les modèles qui vous ressemblent.
            </p>

            <Link href="/boutique" className="btn gold">
              Découvrir la collection
              <ArrowRight size={18} />
            </Link>

          </section>
        </FadeIn>
      ) : (
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.6fr_1fr]">

          {/* LISTE DES ARTICLES */}
          <section className="flex min-w-0 flex-col gap-4">

            {items.map(({ variant, quantity }, index) => (
              <FadeIn
                key={variant.id}
                delay={Math.min(index * 0.1, 0.4)}
              >
                <article className="rounded-2xl border border-[#d5dfd9] bg-white p-4 shadow-sm md:p-6">

                  <div className="flex gap-4 md:gap-6">

                    {/* IMAGE PRODUIT */}
                    <Link
                      href={`/produit/${variant.product.id}`}
                      className="group relative h-32 w-24 shrink-0 overflow-hidden rounded-xl bg-[#e3ece7] md:h-44 md:w-32"
                    >
                      {variant.product.imageUrl ? (
                        <Image
                          src={variant.product.imageUrl}
                          alt={variant.product.name}
                          fill
                          sizes="128px"
                          className="object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <ImageOff
                            size={28}
                            className="text-brand"
                          />
                        </div>
                      )}
                    </Link>

                    {/* INFORMATIONS */}
                    <div className="flex min-w-0 flex-1 flex-col gap-3">

                      <Link
                        href={`/produit/${variant.product.id}`}
                        className="font-bold text-brand hover:underline"
                      >
                        {variant.product.name}
                      </Link>

                      <span className="badge">
                        {variant.label}
                      </span>

                      <p className="muted">
                        Prix unitaire : {fcfa(variant.price)}
                      </p>

                      <p className="text-lg font-bold text-brand">
                        {fcfa(Number(variant.price) * quantity)}
                      </p>

                      <CartQuantity
                        variantId={variant.id}
                        quantity={quantity}
                        stock={variant.stock}
                      />

                    </div>
                  </div>
                </article>
              </FadeIn>
            ))}

            <FadeIn>
              <Link
                href="/boutique"
                className="inline-flex items-center gap-2 py-4 text-sm font-semibold"
              >
                <ArrowLeft size={18} />
                Ajouter d'autres articles
              </Link>
            </FadeIn>

          </section>

          {/* RÉCAPITULATIF */}
          <aside className="lg:sticky lg:top-28">
            <FadeIn delay={0.2}>
              <section className="flex flex-col gap-6 rounded-3xl border border-[#d5dfd9] bg-white p-6 shadow-sm md:p-8">

                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-gold">
                    Order summary
                  </span>

                  <h2>Votre commande</h2>
                </div>

                <div className="flex flex-col gap-4">

                  <div className="flex justify-between gap-4 text-sm">
                    <span className="muted">
                      Articles ({totalQuantity})
                    </span>

                    <strong>{fcfa(subtotal)}</strong>
                  </div>

                  <div className="flex justify-between gap-4 text-sm">
                    <span className="muted">Livraison</span>

                    <span className="text-right text-xs">
                      Calculée à la commande
                    </span>
                  </div>

                </div>

                <div className="h-px bg-[#d5dfd9]" />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-semibold">
                    Sous-total
                  </span>

                  <strong className="text-2xl text-brand">
                    {fcfa(subtotal)}
                  </strong>
                </div>

                <Link
                  href="/commande"
                  className="btn full"
                >
                  <LockKeyhole size={18} />
                  Passer la commande
                  <ArrowRight size={18} />
                </Link>

                <p className="muted text-center">
                  Un compte est nécessaire pour commander.
                  Votre panier est conservé.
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
                      Livraison à Abidjan
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <PackageCheck
                      size={22}
                      className="shrink-0 text-brand"
                    />
                    <span className="text-xs font-medium">
                      Suivi de votre commande
                    </span>
                  </div>

                </div>
              </section>
            </FadeIn>
          </aside>
        </div>
      )}
    </>
  );
}
