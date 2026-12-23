
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  ChevronRight,
  ArrowLeft,
  Truck,
  ShieldCheck,
  Headphones,
} from "lucide-react";

import { db } from "@/lib/db";
import { fcfa } from "@/lib/format";
import { categoryUrl } from "@/lib/categories";
import { getEnabledPaymentMethods } from "@/lib/payment-methods";

import { ProductCard } from "@/components/ProductCard";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductPurchase } from "@/components/ProductPurchase";
import { FadeIn } from "@/components/animations/FadeIn";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { id } = await params;

  const product = await db.product.findFirst({
    where: { id, active: true },
  });

  if (!product) {
    return { title: "Produit introuvable" };
  }

  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.imageUrl
        ? [product.imageUrl]
        : [],
    },
  };
}

export default async function ProductPage({
  params,
}: Props) {
  const { id } = await params;

  const product = await db.product.findFirst({
    where: {
      id,
      active: true,
    },
    include: {
      variants: {
        where: { active: true },
        orderBy: { price: "asc" },
      },
      images: {
        orderBy: { position: "asc" },
      },
    },
  });

  if (!product) notFound();

  const available = product.variants.filter(
    (variant) => variant.stock > 0
  );

  const enabledPaymentMethods =
    getEnabledPaymentMethods();

  const photos = [
    ...(product.imageUrl ? [product.imageUrl] : []),
    ...product.images.map((image) => image.url),
  ];

  const relatedProducts = await db.product.findMany({
    where: {
      active: true,
      category: product.category,
      id: { not: product.id },
    },
    include: {
      variants: {
        where: { active: true },
      },
    },
    take: 4,
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-8 py-6 md:py-10">

      {/* FIL D'ARIANE */}

      <nav
        aria-label="Fil d'Ariane"
        className="flex flex-wrap items-center gap-2 text-xs text-[#52615a]"
      >
        <Link href="/">Accueil</Link>
        <ChevronRight size={14} />

        <Link href="/boutique">Boutique</Link>
        <ChevronRight size={14} />

        <Link href={categoryUrl(product.category)}>
          {product.category}
        </Link>

        <ChevronRight size={14} />

        <span className="font-semibold text-brand">
          {product.name}
        </span>
      </nav>

      {/* RETOUR À LA BOUTIQUE */}

      <Link
        href="/boutique"
        className="inline-flex w-fit items-center gap-2 text-sm font-semibold"
      >
        <ArrowLeft size={18} />
        Retour à la boutique
      </Link>

      {/* CONTENU PRINCIPAL */}

      <section className="grid grid-cols-1! items-start gap-8 lg:grid-cols-2! lg:gap-16">

        {/* GALERIE PHOTOS */}

        <FadeIn>
          <ProductGallery
            key={product.id}
            name={product.name}
            images={photos}
          />
        </FadeIn>

        {/* INFORMATIONS PRODUIT */}

        <FadeIn delay={0.1}>

          <div className="flex flex-col gap-6 lg:py-6">

            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#9a7945]">
              Mèches en Folie
            </span>

            <h1>{product.name}</h1>

            {/* DISPONIBILITÉ */}

            <div className="flex items-center gap-3">

              <span
                className={`size-2.5 rounded-full ${
                  available.length
                    ? "bg-emerald-600"
                    : "bg-red-500"
                }`}
              />

              <span className="text-sm font-semibold">
                {available.length
                  ? "Disponible"
                  : "Rupture de stock"}
              </span>

            </div>

            {/* PRIX */}

            {available.length > 0 && (
              <div>

                <span className="muted">
                  À partir de
                </span>

                <p className="text-3xl font-bold text-brand">
                  {fcfa(available[0].price)}
                </p>

              </div>
            )}

            {/* DESCRIPTION */}

            <p className="whitespace-pre-line leading-relaxed text-[#52615a]">
              {product.description}
            </p>

            <div className="h-px bg-[#d5dfd9]" />

            {/* VARIANTES, ACHAT ET MOYENS DE PAIEMENT */}

            {available.length > 0 ? (
              <ProductPurchase
                enabledPaymentMethods={enabledPaymentMethods}
                variants={available.map((variant) => ({
                  id: variant.id,
                  label: variant.label,
                  price: variant.price,
                  stock: variant.stock,
                }))}
              />
            ) : (
              <div className="rounded-xl bg-[#e3ece7] p-5 text-sm text-brand">
                Ce produit est momentanément indisponible.
                Contactez-nous pour connaître les prochains
                arrivages.
              </div>
            )}

            {/* SERVICES ET RÉASSURANCE */}

            <div className="flex flex-col gap-5 rounded-2xl border border-[#d5dfd9] bg-white p-6">

              {[
                {
                  icon: Truck,
                  title: "Livraison",
                  text: "Recevez votre commande à Abidjan.",
                },
                {
                  icon: ShieldCheck,
                  title: "Suivi de commande",
                  text: "Suivez votre commande depuis votre compte.",
                },
                {
                  icon: Headphones,
                  title: "Conseils personnalisés",
                  text: "Notre équipe vous accompagne dans votre choix.",
                },
              ].map((service) => {
                const Icon = service.icon;

                return (
                  <div
                    key={service.title}
                    className="flex items-center gap-4"
                  >
                    <Icon
                      size={24}
                      className="shrink-0 text-brand"
                    />

                    <div>

                      <p className="text-sm font-bold">
                        {service.title}
                      </p>

                      <p className="muted">
                        {service.text}
                      </p>

                    </div>
                  </div>
                );
              })}

            </div>

            {/* INFORMATIONS COMPLÉMENTAIRES */}

            <div className="flex flex-col divide-y divide-[#d5dfd9] rounded-2xl border border-[#d5dfd9] bg-white px-5">

              <details className="py-4">

                <summary className="cursor-pointer font-semibold text-brand">
                  Informations complémentaires
                </summary>

                <div className="flex flex-col gap-3 pt-4 text-sm text-[#52615a]">

                  <p>Catégorie : {product.category}</p>

                  <p className="whitespace-pre-line">
                    {product.description}
                  </p>

                </div>

              </details>

              {/* ENTRETIEN */}

              <details className="py-4">

                <summary className="cursor-pointer font-semibold text-brand">
                  Conseils d'entretien
                </summary>

                <p className="pt-4 text-sm leading-relaxed text-[#52615a]">
                  Demandez à notre équipe les conseils
                  adaptés à la matière et à la texture de
                  votre produit.
                </p>

              </details>

              {/* LIVRAISON */}

              <details className="py-4">

                <summary className="cursor-pointer font-semibold text-brand">
                  Livraison et assistance
                </summary>

                <p className="pt-4 text-sm text-[#52615a]">
                  Consultez les options de livraison lors
                  de votre commande ou contactez nos boutiques.
                </p>

                <Link
                  href="/nos-boutiques"
                  className="mt-3 inline-block text-sm font-semibold underline"
                >
                  Contacter nos boutiques
                </Link>

              </details>

            </div>

          </div>

        </FadeIn>

      </section>

      {/* PRODUITS SIMILAIRES */}

      {relatedProducts.length > 0 && (

        <section className="flex flex-col gap-6 py-10">

          <FadeIn>

            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#9a7945]">
              Complétez votre look
            </span>

            <h2>Vous aimerez aussi</h2>

          </FadeIn>

          <div className="grid">

            {relatedProducts.map((item, index) => (

              <FadeIn
                key={item.id}
                delay={index * 0.08}
                className="h-full"
              >
                <ProductCard product={item} />
              </FadeIn>

            ))}

          </div>

        </section>

      )}

    </div>
  );
}
