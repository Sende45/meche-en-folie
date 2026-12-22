
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";

import {
  ArrowLeft,
  ArrowUpRight,
  Package,
  Boxes,
  Layers3,
  Eye,
  EyeOff,
  Pencil,
  TriangleAlert,
  ImageOff,
  Store,
  CalendarDays,
  CircleCheck,
} from "lucide-react";

import { ProductForm } from "@/components/ProductForm";
import { FadeIn } from "@/components/animations/FadeIn";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateFr, fcfa } from "@/lib/format";

export const metadata: Metadata = {
  title: "Modifier le produit",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

type EditProductProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditProduct({
  params,
}: EditProductProps) {
  await requireAdmin();

  const { id } = await params;

  const product = await db.product.findUnique({
    where: { id },
    include: {
      variants: {
        where: {
          active: true,
        },
        orderBy: {
          price: "asc",
        },
      },
    },
  });

  if (!product) {
    notFound();
  }

  const attributes = await db.product.findMany({ select: { category: true, texture: true } });
  const categories = [...new Set(attributes.map(p => p.category))].sort((a,b) => a.localeCompare(b,"fr"));
  const textures = [...new Set(attributes.flatMap(p => p.texture ? [p.texture] : []))].sort((a,b) => a.localeCompare(b,"fr"));

  // INDICATEURS DE STOCK
  const totalStock = product.variants.reduce(
    (sum, variant) => sum + variant.stock,
    0
  );

  const lowStockVariants = product.variants.filter(
    (variant) => variant.stock <= 2
  );

  const outOfStockVariants = product.variants.filter(
    (variant) => variant.stock === 0
  );

  const prices = product.variants.map(
    (variant) => Number(variant.price)
  );

  const minPrice =
    prices.length > 0
      ? Math.min(...prices)
      : null;

  const maxPrice =
    prices.length > 0
      ? Math.max(...prices)
      : null;

  const stats = [
    {
      label: "Unités en stock",
      value: totalStock,
      icon: Boxes,
      style: "bg-[#e3ece7] text-brand",
    },
    {
      label: "Variantes actives",
      value: product.variants.length,
      icon: Layers3,
      style: "bg-sky-100 text-sky-700",
    },
    {
      label: "Stocks à surveiller",
      value: lowStockVariants.length,
      icon: TriangleAlert,
      style: "bg-amber-100 text-amber-700",
    },
    {
      label: "Variantes en rupture",
      value: outOfStockVariants.length,
      icon: Package,
      style: "bg-red-100 text-red-700",
    },
  ];

  return (
    <div className="flex flex-col gap-8">

      {/* RETOUR AU CATALOGUE */}
      <FadeIn>
        <Link
          href="/admin/produits"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
        >
          <ArrowLeft size={19} />
          Retour au catalogue
        </Link>
      </FadeIn>

      {/* BANNIÈRE */}
      <FadeIn>
        <section className="relative isolate overflow-hidden rounded-3xl bg-brand p-6 text-white md:p-10">

          <div
            aria-hidden="true"
            className="absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full bg-white/10"
          />

          <div className="flex flex-wrap items-center justify-between gap-6">

            <div className="flex flex-col gap-4">

              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-gold">
                <Pencil size={17} />
                Product management
              </span>

              <h1 className="m-0! text-3xl! text-white! md:text-4xl!">
                Modifier le produit
              </h1>

              <p className="text-lg font-medium text-white/80">
                {product.name}
              </p>

              <div className="flex flex-wrap items-center gap-3">

                <span className="rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white">
                  {product.category}
                </span>

                <span
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${
                    product.active
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {product.active ? (
                    <Eye size={16} />
                  ) : (
                    <EyeOff size={16} />
                  )}

                  {product.active
                    ? "Visible en boutique"
                    : "Produit masqué"}
                </span>

              </div>

            </div>

            {product.active && (
              <Link
                href={`/produit/${product.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn gold"
              >
                <Store size={19} />
                Voir dans la boutique
                <ArrowUpRight size={17} />
              </Link>
            )}

          </div>

        </section>
      </FadeIn>

      {/* INDICATEURS */}
      <section className="grid gap-4 grid-cols-2! xl:grid-cols-4!">

        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <FadeIn
              key={stat.label}
              delay={index * 0.05}
              className="h-full"
            >
              <div className="flex h-full flex-col gap-4 rounded-2xl border border-[#d5dfd9] bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.style}`}
                >
                  <Icon size={24} />
                </div>

                <strong className="text-3xl font-bold text-brand">
                  {stat.value}
                </strong>

                <span className="text-xs font-medium text-[#52615a]">
                  {stat.label}
                </span>

              </div>
            </FadeIn>
          );
        })}

      </section>

      {/* ALERTE DE STOCK */}
      {lowStockVariants.length > 0 && (
        <FadeIn delay={0.1}>
          <div className="flex items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">

            <TriangleAlert
              size={25}
              className="shrink-0 text-amber-700"
            />

            <div className="flex flex-col gap-2">

              <strong className="text-sm text-amber-900">
                Attention aux stocks
              </strong>

              <p className="text-sm text-amber-800">
                Certaines variantes nécessitent un
                réapprovisionnement.
              </p>

              <div className="flex flex-wrap gap-2">

                {lowStockVariants.map((variant) => (
                  <span
                    key={variant.id}
                    className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800"
                  >
                    {variant.label} :{" "}
                    {variant.stock === 0
                      ? "Rupture"
                      : `${variant.stock} restante(s)`}
                  </span>
                ))}

              </div>

            </div>

          </div>
        </FadeIn>
      )}

      {/* FORMULAIRE ET APERÇU */}
      <div className="grid items-start gap-6 grid-cols-1! xl:grid-cols-[1.5fr_1fr]!">

        {/* FORMULAIRE DE MODIFICATION */}
        <FadeIn delay={0.15}>

          <section className="overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white shadow-sm">

            <div className="flex items-center gap-4 border-b border-[#d5dfd9] p-6">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e3ece7]">

                <Pencil
                  size={23}
                  className="text-brand"
                />

              </div>

              <div className="flex flex-col gap-1">

                <h2 className="m-0! text-xl!">
                  Informations du produit
                </h2>

                <p className="muted">
                  Modifiez les informations du catalogue.
                </p>

              </div>

            </div>

            <div className="p-5 md:p-7">

              <ProductForm product={product} categories={categories} textures={textures} />

            </div>

          </section>

        </FadeIn>

        {/* COLONNE LATÉRALE */}
        <div className="flex flex-col gap-6 xl:sticky xl:top-28">

          {/* APERÇU DU PRODUIT */}
          <FadeIn delay={0.2}>
            <section className="overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white shadow-sm">

              <div className="flex items-center gap-3 border-b border-[#d5dfd9] p-5">

                <Eye
                  size={22}
                  className="text-brand"
                />

                <h2 className="m-0! text-lg!">
                  Aperçu du produit
                </h2>

              </div>

              <div className="relative aspect-square overflow-hidden bg-[#e3ece7]">

                {product.imageUrl ? (
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    sizes="(max-width: 1280px) 100vw, 400px"
                    className="object-cover transition-transform duration-700 hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-3">

                    <ImageOff
                      size={48}
                      className="text-[#84958b]"
                    />

                    <span className="muted">
                      Aucune photo disponible
                    </span>

                  </div>
                )}

              </div>

              <div className="flex flex-col gap-4 p-6">

                <span className="self-start rounded-full bg-[#e3ece7] px-3 py-1.5 text-xs font-semibold text-brand">
                  {product.category}
                </span>

                <h3 className="text-xl font-bold text-brand">
                  {product.name}
                </h3>

                <p className="whitespace-pre-line text-sm leading-relaxed text-[#52615a]">
                  {product.description ||
                    "Aucune description renseignée."}
                </p>

                {minPrice !== null && (
                  <div className="flex flex-col gap-1">

                    <span className="muted">
                      {minPrice === maxPrice
                        ? "Prix de vente"
                        : "À partir de"}
                    </span>

                    <strong className="text-2xl text-brand">
                      {fcfa(minPrice)}
                    </strong>

                    {maxPrice !== null &&
                      maxPrice !== minPrice && (
                        <span className="muted">
                          Jusqu&apos;à {fcfa(maxPrice)}
                        </span>
                      )}

                  </div>
                )}

                <div className="h-px bg-[#d5dfd9]" />

                <div className="flex items-center gap-2 text-xs text-[#52615a]">

                  <CalendarDays size={16} />

                  Ajouté le {dateFr(product.createdAt)}

                </div>

                {product.active && (
                  <Link
                    href={`/produit/${product.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn light full"
                  >
                    <Store size={18} />
                    Voir la fiche publique
                  </Link>
                )}

              </div>

            </section>
          </FadeIn>

          {/* RÉCAPITULATIF DES VARIANTES */}
          <FadeIn delay={0.25}>
            <section className="overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white shadow-sm">

              <div className="flex items-center gap-3 border-b border-[#d5dfd9] p-5">

                <Layers3
                  size={23}
                  className="text-brand"
                />

                <div className="flex flex-col gap-1">

                  <h2 className="m-0! text-lg!">
                    Variantes et stock
                  </h2>

                  <p className="muted">
                    Inventaire des variantes actives
                  </p>

                </div>

              </div>

              <div className="flex flex-col gap-5 p-5">

                {product.variants.length === 0 ? (
                  <div className="flex flex-col items-center gap-3 py-6 text-center">

                    <Package
                      size={36}
                      className="text-[#84958b]"
                    />

                    <p className="muted">
                      Aucune variante active.
                    </p>

                  </div>
                ) : (
                  product.variants.map((variant) => (
                    <div
                      key={variant.id}
                      className="flex flex-col gap-3 rounded-xl border border-[#d5dfd9] p-4"
                    >

                      <div className="flex items-start justify-between gap-3">

                        <div className="flex flex-col gap-1">

                          <strong className="text-sm text-brand">
                            {variant.label}
                          </strong>

                          <span className="text-xs text-[#52615a]">
                            {fcfa(variant.price)}
                          </span>

                        </div>

                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${
                            variant.stock === 0
                              ? "bg-red-100 text-red-700"
                              : variant.stock <= 2
                                ? "bg-amber-100 text-amber-800"
                                : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {variant.stock === 0
                            ? "Rupture"
                            : `${variant.stock} unités`}
                        </span>

                      </div>

                      {/* INDICATEUR DE STOCK */}
                      <div className="h-2 overflow-hidden rounded-full bg-[#e3ece7]">

                        <div
                          className={`h-full rounded-full ${
                            variant.stock <= 2
                              ? "bg-amber-500"
                              : "bg-brand"
                          }`}
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(
                                0,
                                (variant.stock / 10) * 100
                              )
                            )}%`,
                          }}
                        />

                      </div>

                    </div>
                  ))
                )}

                <p className="text-xs text-[#52615a]">
                  Échelle des indicateurs : 0 à 10 unités.
                </p>

                <div className="flex items-center justify-between border-t border-[#d5dfd9] pt-4">

                  <span className="text-sm font-medium">
                    Stock total actif
                  </span>

                  <strong className="text-xl text-brand">
                    {totalStock}
                  </strong>

                </div>

              </div>

            </section>
          </FadeIn>

          {/* VISIBILITÉ */}
          <FadeIn delay={0.3}>
            <div className="flex items-start gap-3 rounded-2xl border border-[#d5dfd9] bg-[#f6f8f6] p-5">

              {product.active ? (
                <CircleCheck
                  size={24}
                  className="shrink-0 text-brand"
                />
              ) : (
                <EyeOff
                  size={24}
                  className="shrink-0 text-[#52615a]"
                />
              )}

              <div className="flex flex-col gap-2">

                <strong className="text-sm text-brand">
                  Visibilité du produit
                </strong>

                <p className="text-xs leading-relaxed text-[#52615a]">
                  {product.active
                    ? "Ce produit est actuellement visible dans la boutique."
                    : "Ce produit est actuellement masqué dans la boutique."}
                </p>

              </div>

            </div>
          </FadeIn>

        </div>

      </div>

    </div>
  );
}
