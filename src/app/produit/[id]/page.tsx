
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";

import {
  ChevronRight,
  ArrowLeft,
  Truck,
  ShieldCheck,
  Headphones,
  Sparkles,
  ImageOff,
} from "lucide-react";

import { db } from "@/lib/db";
import { ProductCard } from "@/components/ProductCard";
import { ProductPurchase } from "@/components/ProductPurchase";
import { FadeIn } from "@/components/animations/FadeIn";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;

  const product = await db.product.findFirst({
    where: { id, active: true },
  });

  if (!product) {
    return {
      title: "Produit introuvable",
    };
  }

  return {
    title: product.name,
    description:
      product.description ||
      `Découvrez ${product.name} chez Mèches en Folie.`,
    openGraph: {
      title: product.name,
      description: product.description || "",
      images: product.imageUrl
        ? [product.imageUrl]
        : [],
    },
  };
}

export default async function ProductPage({
  params,
}: ProductPageProps) {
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
    },
  });

  if (!product) notFound();

  const available = product.variants.filter(
    (variant) => variant.stock > 0
  );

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
    orderBy: { createdAt: "desc" },
    take: 4,
  });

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

          <Link href="/boutique">Boutique</Link>
          <ChevronRight size={14} />

          <Link
            href={`/boutique?categorie=${encodeURIComponent(
              product.category
            )}`}
          >
            {product.category}
          </Link>

          <ChevronRight size={14} />

          <span className="font-semibold text-brand">
            {product.name}
          </span>
        </nav>
      </FadeIn>

      {/* RETOUR BOUTIQUE */}
      <Link
        href="/boutique"
        className="inline-flex w-fit items-center gap-2 text-sm font-semibold"
      >
        <ArrowLeft size={18} />
        Retour à la boutique
      </Link>

      {/* FICHE PRODUIT */}
      <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-16">
        {/* PHOTO */}
        <FadeIn>
          <div className="group relative aspect-[3/4] overflow-hidden rounded-3xl bg-[#e3ece7]">
            {product.imageUrl ? (
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                preload
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-brand">
                <ImageOff size={48} />
                <span>Photo bientôt disponible</span>
              </div>
            )}

            <span className="absolute left-4 top-4 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold text-brand backdrop-blur-md">
              {product.category}
            </span>
          </div>
        </FadeIn>

        {/* INFORMATIONS PRODUIT */}
        <FadeIn delay={0.15}>
          <div className="flex flex-col gap-6 lg:py-8">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-gold">
              <Sparkles size={16} />
              Mèches en Folie
            </span>

            <h1>{product.name}</h1>

            <div className="flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  available.length > 0
                    ? "bg-emerald-600"
                    : "bg-red-500"
                }`}
              />

              <span
                className={`text-sm font-semibold ${
                  available.length > 0
                    ? "text-emerald-700"
                    : "text-red-600"
                }`}
              >
                {available.length > 0
                  ? "Disponible"
                  : "Rupture de stock"}
              </span>
            </div>

            <p className="whitespace-pre-line leading-relaxed text-[#52615a]">
              {product.description}
            </p>

            <div className="h-px bg-[#d5dfd9]" />

            {/* SÉLECTION DU MODÈLE */}
            <ProductPurchase
              variants={available.map((variant) => ({
                id: variant.id,
                label: variant.label,
                price: Number(variant.price),
                stock: variant.stock,
              }))}
            />

            {/* SERVICES */}
            <div className="flex flex-col gap-5 rounded-2xl border border-[#d5dfd9] bg-white p-6">
              <div className="flex items-center gap-4">
                <Truck size={24} className="text-brand" />

                <div>
                  <p className="text-sm font-bold">
                    Livraison
                  </p>
                  <p className="muted">
                    Recevez votre commande à Abidjan.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <ShieldCheck
                  size={24}
                  className="text-brand"
                />

                <div>
                  <p className="text-sm font-bold">
                    Suivi de commande
                  </p>
                  <p className="muted">
                    Suivez votre colis depuis votre compte.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Headphones
                  size={24}
                  className="text-brand"
                />

                <div>
                  <p className="text-sm font-bold">
                    À votre écoute
                  </p>
                  <p className="muted">
                    Besoin d'aide pour choisir votre modèle ?
                  </p>
                </div>
              </div>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* PRODUITS SIMILAIRES */}
      {relatedProducts.length > 0 && (
        <section className="flex flex-col gap-6 py-10">
          <FadeIn>
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
              Complete your look
            </span>

            <h2>Vous aimerez aussi</h2>

            <p className="muted mt-2">
              Découvrez d'autres modèles de notre collection.
            </p>
          </FadeIn>

          <div className="grid">
            {relatedProducts.map((item, index) => (
              <FadeIn
                key={item.id}
                delay={index * 0.1}
              >
                <ProductCard product={item} />
              </FadeIn>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
