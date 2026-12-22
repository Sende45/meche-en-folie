
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

import {
  Package,
  PackagePlus,
  Boxes,
  Eye,
  EyeOff,
  Search,
  SearchX,
  TriangleAlert,
  Pencil,
  ChevronDown,
  ArrowUpRight,
  Store,
  ImageOff,
  Layers3,
  X,
  SlidersHorizontal,
} from "lucide-react";

import { ProductForm } from "@/components/ProductForm";
import { FadeIn } from "@/components/animations/FadeIn";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { fcfa } from "@/lib/format";

export const metadata: Metadata = {
  title: "Produits et stock",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

type AdminProductsProps = {
  searchParams: Promise<{
    q?: string | string[];
    categorie?: string | string[];
    visible?: string | string[];
    stock?: string | string[];
  }>;
};

export default async function AdminProducts({
  searchParams,
}: AdminProductsProps) {
  await requireAdmin();

  const params = await searchParams;

  const q =
    typeof params.q === "string"
      ? params.q.trim().slice(0, 100)
      : "";

  const category =
    typeof params.categorie === "string"
      ? params.categorie
      : "";

  const visibility =
    typeof params.visible === "string" &&
    ["active", "hidden"].includes(params.visible)
      ? params.visible
      : "";

  const stockFilter =
    typeof params.stock === "string" &&
    ["available", "low", "out"].includes(params.stock)
      ? params.stock
      : "";

  // RÉCUPÉRATION DU CATALOGUE
  const products = await db.product.findMany({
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
    orderBy: {
      createdAt: "desc",
    },
  });

  // CATÉGORIES DISPONIBLES
  const categories = [
    ...new Set(products.map((p) => p.category)),
  ].sort((a, b) => a.localeCompare(b, "fr"));

  // CALCUL DES STOCKS ET DES PRIX
  const catalog = products.map((product) => {
    const totalStock = product.variants.reduce(
      (sum, variant) => sum + variant.stock,
      0
    );

    const prices = product.variants.map(
      (variant) => Number(variant.price)
    );

    const lowStockVariants = product.variants.filter(
      (variant) => variant.stock <= 2
    ).length;

    return {
      ...product,
      totalStock,
      lowStockVariants,
      minPrice:
        prices.length > 0
          ? Math.min(...prices)
          : null,
      maxPrice:
        prices.length > 0
          ? Math.max(...prices)
          : null,
    };
  });

  // INDICATEURS GLOBAUX
  const totalProducts = catalog.length;

  const activeProducts = catalog.filter(
    (product) => product.active
  ).length;

  const totalStock = catalog.reduce(
    (sum, product) => sum + product.totalStock,
    0
  );

  const productsToWatch = catalog.filter(
    (product) =>
      product.active &&
      (
        product.totalStock <= 2 ||
        product.lowStockVariants > 0
      )
  ).length;

  const outOfStock = catalog.filter(
    (product) =>
      product.active && product.totalStock === 0
  ).length;

  // RECHERCHE ET FILTRES
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const filteredProducts = catalog.filter(
    (product) => {
      const matchesSearch =
        !q ||
        normalize(product.name).includes(
          normalize(q)
        ) ||
        normalize(product.category).includes(
          normalize(q)
        ) ||
        product.variants.some((variant) =>
          normalize(variant.label).includes(
            normalize(q)
          )
        );

      const matchesCategory =
        !category ||
        product.category === category;

      const matchesVisibility =
        !visibility ||
        (visibility === "active"
          ? product.active
          : !product.active);

      const matchesStock =
        !stockFilter ||
        (
          stockFilter === "out" &&
          product.totalStock === 0
        ) ||
        (
          stockFilter === "low" &&
          product.totalStock > 0 &&
          product.lowStockVariants > 0
        ) ||
        (
          stockFilter === "available" &&
          product.totalStock > 0
        );

      return (
        matchesSearch &&
        matchesCategory &&
        matchesVisibility &&
        matchesStock
      );
    }
  );

  const hasFilters = Boolean(
    q || category || visibility || stockFilter
  );

  const stats = [
    {
      label: "Produits au catalogue",
      value: totalProducts,
      description: "Toutes catégories",
      icon: Package,
      style: "bg-[#e3ece7] text-brand",
    },
    {
      label: "Produits visibles",
      value: activeProducts,
      description: "En ligne dans la boutique",
      icon: Eye,
      style: "bg-emerald-100 text-emerald-700",
    },
    {
      label: "Unités en stock",
      value: totalStock,
      description: "Variantes actives",
      icon: Boxes,
      style: "bg-sky-100 text-sky-700",
    },
    {
      label: "Produits à surveiller",
      value: productsToWatch,
      description: `${outOfStock} en rupture`,
      icon: TriangleAlert,
      style: "bg-amber-100 text-amber-700",
    },
  ];

  return (
    <div className="flex flex-col gap-8">

      {/* BANNIÈRE PRINCIPALE */}
      <FadeIn>
        <section className="relative isolate overflow-hidden rounded-3xl bg-brand p-6 text-white md:p-10">

          <div
            aria-hidden="true"
            className="absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full bg-white/10"
          />

          <div className="flex flex-wrap items-center justify-between gap-6">

            <div className="flex flex-col gap-4">

              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-gold">
                <Boxes size={18} />
                Catalog & Inventory
              </span>

              <h1 className="m-0! text-3xl! text-white! md:text-4xl!">
                Produits et stock
              </h1>

              <p className="text-sm text-white/80">
                Gérez votre catalogue, vos variantes
                et votre inventaire.
              </p>

            </div>

            <div className="flex flex-wrap gap-3">

              <a
                href="#ajouter-produit"
                className="btn gold"
              >
                <PackagePlus size={20} />
                Ajouter un produit
              </a>

              <Link
                href="/boutique"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-semibold text-white! transition-colors hover:bg-white/10"
              >
                <Store size={18} />
                Voir la boutique
              </Link>

            </div>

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

                <div className="flex flex-col gap-1">

                  <span className="text-sm font-semibold">
                    {stat.label}
                  </span>

                  <span className="text-xs text-[#52615a]">
                    {stat.description}
                  </span>

                </div>

              </div>
            </FadeIn>
          );
        })}

      </section>

      {/* ALERTE DE STOCK */}
      {productsToWatch > 0 && (
        <FadeIn delay={0.1}>
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100">

              <TriangleAlert
                size={25}
                className="text-amber-700"
              />

            </div>

            <div className="min-w-0 flex-1">

              <strong className="text-sm text-amber-900">
                Attention aux stocks
              </strong>

              <p className="mt-1 text-xs text-amber-800">
                {productsToWatch} produit(s) présentent
                un stock faible ou une rupture sur
                au moins une variante.
              </p>

            </div>

            <Link
              href="/admin/produits?stock=low"
              className="btn light"
            >
              Stocks faibles
              <ArrowUpRight size={16} />
            </Link>

            {outOfStock > 0 && (
              <Link
                href="/admin/produits?stock=out"
                className="btn light"
              >
                Ruptures ({outOfStock})
              </Link>
            )}

          </div>
        </FadeIn>
      )}

      {/* RECHERCHE ET FILTRES */}
      <FadeIn delay={0.15}>
        <section className="flex flex-col gap-5 rounded-2xl border border-[#d5dfd9] bg-white p-5 shadow-sm">

          <div className="flex items-center gap-2">

            <SlidersHorizontal
              size={21}
              className="text-brand"
            />

            <h2 className="m-0! text-lg!">
              Rechercher et filtrer
            </h2>

          </div>

          <form
            action="/admin/produits"
            method="GET"
            className="flex flex-col gap-4"
          >

            <div className="relative">

              <Search
                size={20}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#52615a]"
              />

              <input
                name="q"
                defaultValue={q}
                placeholder="Nom, catégorie, variante..."
                aria-label="Rechercher un produit"
                className="w-full pl-12!"
              />

            </div>

            <div className="grid gap-4 grid-cols-1! md:grid-cols-3!">

              <label className="flex flex-col gap-2">

                <span className="text-xs font-semibold">
                  Catégorie
                </span>

                <select
                  name="categorie"
                  defaultValue={category}
                >

                  <option value="">
                    Toutes les catégories
                  </option>

                  {categories.map((value) => (
                    <option
                      key={value}
                      value={value}
                    >
                      {value}
                    </option>
                  ))}

                </select>

              </label>

              <label className="flex flex-col gap-2">

                <span className="text-xs font-semibold">
                  Visibilité
                </span>

                <select
                  name="visible"
                  defaultValue={visibility}
                >

                  <option value="">
                    Tous les produits
                  </option>

                  <option value="active">
                    Produits visibles
                  </option>

                  <option value="hidden">
                    Produits masqués
                  </option>

                </select>

              </label>

              <label className="flex flex-col gap-2">

                <span className="text-xs font-semibold">
                  État du stock
                </span>

                <select
                  name="stock"
                  defaultValue={stockFilter}
                >

                  <option value="">
                    Tous les stocks
                  </option>

                  <option value="available">
                    Disponible
                  </option>

                  <option value="low">
                    Stock faible
                  </option>

                  <option value="out">
                    Rupture de stock
                  </option>

                </select>

              </label>

            </div>

            <div className="flex flex-wrap gap-3">

              <button
                type="submit"
                className="btn"
              >
                <Search size={18} />
                Appliquer les filtres
              </button>

              {hasFilters && (
                <Link
                  href="/admin/produits"
                  className="btn light"
                >
                  <X size={18} />
                  Réinitialiser
                </Link>
              )}

            </div>

          </form>

        </section>
      </FadeIn>

      {/* CATALOGUE */}
      <FadeIn delay={0.2}>
        <section className="overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d5dfd9] p-5 md:p-7">

            <div className="flex items-center gap-3">

              <Package
                size={25}
                className="text-brand"
              />

              <div>

                <h2 className="m-0! text-xl!">
                  Catalogue produits
                </h2>

                <p className="muted mt-1">
                  {filteredProducts.length} produit(s)
                  sur {totalProducts}
                </p>

              </div>

            </div>

            <a
              href="#ajouter-produit"
              className="btn"
            >
              <PackagePlus size={18} />
              Nouveau produit
            </a>

          </div>

          {/* AUCUN PRODUIT */}
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center gap-5 p-10 text-center">

              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#e3ece7]">

                <SearchX
                  size={38}
                  className="text-brand"
                />

              </div>

              <h3>Aucun produit trouvé</h3>

              <p className="muted">
                {hasFilters
                  ? "Modifiez vos critères de recherche."
                  : "Ajoutez votre premier produit au catalogue."}
              </p>

              {hasFilters ? (
                <Link
                  href="/admin/produits"
                  className="btn light"
                >
                  Réinitialiser les filtres
                </Link>
              ) : (
                <a
                  href="#ajouter-produit"
                  className="btn"
                >
                  Ajouter un produit
                </a>
              )}

            </div>
          ) : (
            <div className="overflow-x-auto">

              <table className="w-full min-w-[850px] border-collapse text-left">

                <thead className="bg-[#f6f8f6]">

                  <tr className="text-xs uppercase tracking-wider text-[#52615a]">

                    <th className="px-5 py-4">
                      Produit
                    </th>

                    <th className="px-5 py-4">
                      Catégorie
                    </th>

                    <th className="px-5 py-4">
                      Prix
                    </th>

                    <th className="px-5 py-4">
                      Stock
                    </th>

                    <th className="px-5 py-4">
                      Visibilité
                    </th>

                    <th className="px-5 py-4">
                      Actions
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {filteredProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="border-t border-[#e3ece7] transition-colors hover:bg-[#f6f8f6]"
                    >

                      {/* PHOTO ET NOM */}
                      <td className="px-5 py-5">

                        <div className="flex items-center gap-4">

                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#e3ece7]">

                            {product.imageUrl ? (
                              <Image
                                src={product.imageUrl}
                                alt={product.name}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center">

                                <ImageOff
                                  size={25}
                                  className="text-[#84958b]"
                                />

                              </div>
                            )}

                          </div>

                          <div className="flex flex-col gap-2">

                            <Link
                              href={`/admin/produits/${product.id}`}
                              className="text-sm font-bold text-brand hover:underline"
                            >
                              {product.name}
                            </Link>

                            <span className="inline-flex items-center gap-1 text-xs text-[#52615a]">

                              <Layers3 size={14} />

                              {product.variants.length}
                              {" "}variante(s) active(s)

                            </span>

                          </div>

                        </div>

                      </td>

                      {/* CATÉGORIE */}
                      <td className="px-5 py-5">

                        <span className="whitespace-nowrap rounded-full bg-[#e3ece7] px-3 py-1.5 text-xs font-medium text-brand">
                          {product.category}
                        </span>

                      </td>

                      {/* PRIX */}
                      <td className="px-5 py-5">

                        {product.minPrice === null ? (
                          <span className="muted">
                            Non défini
                          </span>
                        ) : (
                          <div className="flex flex-col gap-1 whitespace-nowrap">

                            <strong className="text-sm text-brand">
                              {fcfa(product.minPrice)}
                            </strong>

                            {product.maxPrice !== null &&
                              product.maxPrice !==
                                product.minPrice && (
                                <span className="muted">
                                  à {fcfa(product.maxPrice)}
                                </span>
                              )}

                          </div>
                        )}

                      </td>

                      {/* STOCK */}
                      <td className="px-5 py-5">

                        <div className="flex flex-col items-start gap-2">

                          <span
                            className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${
                              product.totalStock === 0
                                ? "bg-red-100 text-red-700"
                                : product.lowStockVariants > 0
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {product.totalStock === 0
                              ? "Rupture"
                              : `${product.totalStock} unités`}
                          </span>

                          {product.lowStockVariants > 0 &&
                            product.totalStock > 0 && (
                              <span className="text-xs text-amber-700">
                                {product.lowStockVariants}
                                {" "}variante(s) à surveiller
                              </span>
                            )}

                        </div>

                      </td>

                      {/* VISIBILITÉ */}
                      <td className="px-5 py-5">

                        {product.active ? (
                          <span className="inline-flex items-center gap-2 whitespace-nowrap text-xs font-semibold text-emerald-700">

                            <Eye size={17} />
                            Visible

                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2 whitespace-nowrap text-xs font-semibold text-[#52615a]">

                            <EyeOff size={17} />
                            Masqué

                          </span>
                        )}

                      </td>

                      {/* ACTIONS */}
                      <td className="px-5 py-5">

                        <div className="flex items-center gap-2">

                          <Link
                            href={`/admin/produits/${product.id}`}
                            className="inline-flex items-center gap-2 rounded-xl border border-[#d5dfd9] px-3 py-2 text-xs font-semibold text-brand transition-colors hover:bg-[#e3ece7]"
                          >
                            <Pencil size={16} />
                            Modifier
                          </Link>

                          {product.active && (
                            <Link
                              href={`/produit/${product.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Voir ${product.name} dans la boutique`}
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#d5dfd9] text-brand transition-colors hover:bg-[#e3ece7]"
                            >
                              <ArrowUpRight size={18} />
                            </Link>
                          )}

                        </div>

                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

            </div>
          )}

        </section>
      </FadeIn>

      {/* AJOUT D'UN PRODUIT */}
      <FadeIn delay={0.25}>
        <section
          id="ajouter-produit"
          className="scroll-mt-28 overflow-hidden rounded-3xl border border-[#d5dfd9] bg-white shadow-sm"
        >

          <details
            className="group"
            open
          >

            <summary className="flex cursor-pointer list-none items-center gap-4 p-5 transition-colors hover:bg-[#f6f8f6] [&::-webkit-details-marker]:hidden md:p-7">

              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#e3ece7]">

                <PackagePlus
                  size={28}
                  className="text-brand"
                />

              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-1">

                <h2 className="m-0! text-xl!">
                  Ajouter un produit
                </h2>

                <p className="muted">
                  Enrichissez votre catalogue avec
                  un nouveau produit.
                </p>

              </div>

              <ChevronDown
                size={23}
                className="shrink-0 text-brand transition-transform group-open:rotate-180"
              />

            </summary>

            <div className="border-t border-[#d5dfd9] p-5 md:p-7">

              <div className="mb-6 rounded-xl bg-[#f6f8f6] p-4">

                <p className="text-sm text-[#52615a]">
                  Renseignez les informations du produit
                  avant de configurer ses variantes,
                  ses prix et ses stocks.
                </p>

              </div>

              <ProductForm categories={categories} textures={[...new Set(products.flatMap(p => p.texture ? [p.texture] : []))].sort((a,b) => a.localeCompare(b,"fr"))} />

            </div>

          </details>

        </section>
      </FadeIn>

    </div>
  );
}
