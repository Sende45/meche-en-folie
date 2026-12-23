
import type { Metadata } from "next";
import Link from "next/link";

import {
  ShoppingBag,
  ArrowRight,
  ChevronRight,
  Sparkles,
  ScanFace,
  X,
} from "lucide-react";

import { db } from "@/lib/db";

import {
  CATEGORIES,
  findCategory,
  normalizeCategory,
} from "@/lib/categories";

import { CategoryCard } from "@/components/CategoryCard";
import { ProductCard } from "@/components/ProductCard";
import { ShopFilters } from "@/components/ShopFilters";
import { FadeIn } from "@/components/animations/FadeIn";

export const metadata: Metadata = {
  title: "Boutique",
  description:
    "Découvrez nos mèches, perruques, frontales, closures et accessoires à Abidjan.",
};

type Params = Record<
  string,
  string | string[] | undefined
>;

function readParam(
  value: string | string[] | undefined
) {
  return typeof value === "string"
    ? value.trim().slice(0, 100)
    : "";
}

function readPrice(value: string) {
  if (!value) return null;

  const number = Number(value);

  return Number.isSafeInteger(number) && number >= 0
    ? number
    : null;
}

export default async function Shop({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const params = await searchParams;

  const q = readParam(params.q);
  const categorie = readParam(params.categorie);
  const tri = readParam(params.tri) || "recent";
  const stock = readParam(params.stock);
  const texture = readParam(params.texture);
  const longueur = readParam(params.longueur);
  const prixMin = readParam(params.prixMin);
  const prixMax = readParam(params.prixMax);

  const minimum = readPrice(prixMin);
  const maximum = readPrice(prixMax);

  const selectedCategory = findCategory(categorie);

  const currentCategory =
    selectedCategory?.slug ?? normalizeCategory(categorie);

  const products = await db.product.findMany({
    where: { active: true },
    include: {
      variants: { where: { active: true } },
      images: { orderBy: { position: "asc" }, take: 5 },
    },
    orderBy: { createdAt: "desc" },
  });

  const norm = normalizeCategory;
  const categoryKey = (value: string) => findCategory(value)?.slug ?? norm(value);
  const textureMap = new Map<string, string>();
  const lengthSet = new Set<number>();

  for (const product of products) {
    const value = product.texture?.trim();
    if (value) textureMap.set(norm(value), value);

    for (const variant of product.variants) {
      if (typeof variant.length === "number") {
        lengthSet.add(variant.length);
      }
    }
  }

  const textureOptions: string[] = Array.from(textureMap.values())
    .sort((a, b) => a.localeCompare(b, "fr"));

  const lengthOptions: string[] = Array.from(lengthSet)
    .sort((a, b) => a - b)
    .map(String);

  const categoryMap = new Map<string,string>();
  for (const p of products) categoryMap.set(categoryKey(p.category), findCategory(p.category)?.name ?? p.category);
  const categoryOptions = [...categoryMap].map(([value,label]) => ({value,label})).sort((a,b) => a.label.localeCompare(b.label,"fr"));

  const filtered = products.filter(p => {
    if (categorie && categoryKey(p.category) !== categoryKey(categorie)) return false;
    if (texture && norm(p.texture ?? "") !== norm(texture)) return false;

    if (q) {
      const category = findCategory(p.category);

      const searchableText = norm([
        p.name,
        p.category,
        p.description,
        p.texture ?? "",
        category?.name ?? "",
        category?.slug ?? "",
        ...(category?.aliases ?? []),
        ...p.variants.flatMap((v) => [
          v.label,
          v.color ?? "",
          v.length !== null ? `${v.length} pouces` : "",
        ]),
      ].join(" "));

      const keywords = norm(q).split(/\s+/).filter(Boolean);

      if (!keywords.every((keyword) => searchableText.includes(keyword))) {
        return false;
      }
    }

    return true;
  }).map(p => ({ ...p, variants: p.variants.filter(v =>
    (stock !== "available" || v.stock > 0) &&
    (minimum === null || v.price >= minimum) &&
    (maximum === null || v.price <= maximum) &&
    (!longueur || String(v.length) === longueur)
  )})).filter(p => !(stock === "available" || minimum !== null || maximum !== null || longueur) || p.variants.length > 0);

  function minPrice(
    product: (typeof filtered)[number]
  ) {
    const available = product.variants.filter(
      (variant) => variant.stock > 0
    );

    const variants = available.length
      ? available
      : product.variants;

    return variants.length
      ? Math.min(...variants.map((v) => v.price))
      : null;
  }

  filtered.sort((a, b) => {
    if (tri === "az") {
      return a.name.localeCompare(b.name, "fr");
    }

    if (tri === "za") {
      return b.name.localeCompare(a.name, "fr");
    }

    if (
      tri === "prix-asc" ||
      tri === "prix-desc"
    ) {
      const priceA = minPrice(a);
      const priceB = minPrice(b);

      if (priceA === null && priceB === null) return 0;
      if (priceA === null) return 1;
      if (priceB === null) return -1;

      return tri === "prix-asc"
        ? priceA - priceB
        : priceB - priceA;
    }

    return tri === "ancien"
      ? a.createdAt.getTime() - b.createdAt.getTime()
      : b.createdAt.getTime() - a.createdAt.getTime();
  });

  const filterValues = {
    q,
    categorie: currentCategory,
    tri,
    stock,
    texture,
    longueur,
    prixMin,
    prixMax,
  };

  function shopUrl(
    changes: Partial<typeof filterValues> = {}
  ) {
    const values = {
      ...filterValues,
      ...changes,
    };

    const query = new URLSearchParams();

    Object.entries(values).forEach(([key, value]) => {
      if (
        value &&
        !(key === "tri" && value === "recent")
      ) {
        query.set(key, value);
      }
    });

    return query.size
      ? `/boutique?${query.toString()}#catalogue`
      : "/boutique#catalogue";
  }

  const activeFilters = [
    {
      key: "q",
      value: q,
      label: q ? `Recherche : ${q}` : "",
    },
    {
      key: "categorie",
      value: categorie,
      label: selectedCategory?.name || categorie,
    },
    {
      key: "texture",
      value: texture,
      label: texture,
    },
    {
      key: "longueur",
      value: longueur,
      label: `${longueur} pouces`,
    },
    {
      key: "prixMin",
      value: prixMin,
      label: `Min. ${prixMin} FCFA`,
    },
    {
      key: "prixMax",
      value: prixMax,
      label: `Max. ${prixMax} FCFA`,
    },
    {
      key: "stock",
      value: stock === "available" ? stock : "",
      label: "En stock",
    },
  ].filter((item) => item.value);

  const filterKey = JSON.stringify(filterValues);

  return (
    <div className="flex flex-col gap-10 py-6 md:gap-14 md:py-10">
      {/* FIL D'ARIANE */}

      <nav
        aria-label="Fil d'Ariane"
        className="flex items-center gap-2 text-xs"
      >
        <Link href="/">Accueil</Link>
        <ChevronRight size={14} />
        <span>Boutique</span>
      </nav>

      {/* BANNIÈRE */}

      <FadeIn>
        <section className="relative isolate flex min-h-[240px] flex-col justify-center overflow-hidden rounded-2xl bg-brand px-6 py-10 md:min-h-[300px] md:px-14">
          <div
            className="shop-hero-image absolute inset-0 -z-20 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('/images/shop-banner.jpg')",
            }}
          />

          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0a2b1e]/95 via-[#12402f]/65 to-transparent" />

          <div className="flex max-w-xl flex-col gap-4">
            <span className="animate-fade-up text-[10px] font-bold uppercase tracking-[0.3em] text-gold">
              The Beauty Collection
            </span>

            <h1 className="animate-fade-up delay-100 text-white!">
              Trouvez votre style.
              <br />
              Révélez votre beauté.
            </h1>

            <p className="animate-fade-up delay-200 max-w-md text-sm text-white/80">
              Des collections pensées pour sublimer
              chaque personnalité.
            </p>

            <Link
              href="#catalogue"
              className="btn gold animate-fade-up delay-300 self-start"
            >
              Explorer la collection
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </FadeIn>

      {/* UNIVERS */}

      <section className="flex flex-col gap-6">
        <FadeIn>
          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#9a7945]">
            Nos collections
          </span>

          <h2>Explorez nos univers</h2>
        </FadeIn>

        <div className="shop-universe-grid">
          {CATEGORIES.map((category, index) => {
            const catalogImages = products
              .filter(
                (product) =>
                  findCategory(product.category)?.slug ===
                  category.slug
              )
              .flatMap((product) => [
                ...(product.imageUrl
                  ? [product.imageUrl]
                  : []),
                ...product.images.map(
                  (image) => image.url
                ),
              ]);

            return (
              <FadeIn
                key={category.slug}
                delay={index * 0.12}
              >
                <CategoryCard
                  index={index}
                  category={{
                    ...category,

                    image: category.image,

                    images: [
                      ...new Set([
                        ...category.images,
                        ...catalogImages,
                      ]),
                    ].slice(0, 6),
                  }}
                />
              </FadeIn>
            );
          })}
        </div>
      </section>

      {/* CATALOGUE */}

      <section
        id="catalogue"
        className="shop-catalog-layout scroll-mt-32"
      >
        {/* FILTRES LATÉRAUX */}

        <ShopFilters
          key={filterKey}
          q={q}
          categorie={currentCategory}
          tri={tri}
          stock={stock}
          texture={texture}
          longueur={longueur}
          prixMin={prixMin}
          prixMax={prixMax}
          categories={categoryOptions}
          textures={textureOptions}
          lengths={lengthOptions}
        />

        {/* PRODUITS */}

        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d5dfd9] pb-5">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9a7945]">
                La collection
              </span>

              <h2 className="text-2xl! md:text-3xl!">
                {selectedCategory?.name ||
                  categorie ||
                  "Tous nos produits"}
              </h2>

              <p className="muted mt-2">
                {filtered.length} produit(s)
              </p>
            </div>

            {/* TRI */}

            <form
              action="/boutique#catalogue"
              method="GET"
              className="flex items-center gap-2"
            >
              {Object.entries(filterValues)
                .filter(
                  ([key, value]) =>
                    key !== "tri" && value
                )
                .map(([key, value]) => (
                  <input
                    key={key}
                    type="hidden"
                    name={key}
                    value={value}
                  />
                ))}

              <select
                name="tri"
                defaultValue={tri}
                aria-label="Trier les produits"
                className="text-xs!"
              >
                <option value="recent">
                  Nouveautés
                </option>

                <option value="ancien">
                  Plus anciens
                </option>

                <option value="prix-asc">
                  Prix croissant
                </option>

                <option value="prix-desc">
                  Prix décroissant
                </option>

                <option value="az">
                  Nom : A à Z
                </option>

                <option value="za">
                  Nom : Z à A
                </option>
              </select>

              <button
                type="submit"
                className="rounded-xl bg-brand px-4 py-3 text-xs font-semibold text-white"
              >
                OK
              </button>
            </form>
          </div>

          {/* FILTRES ACTIFS */}

          {activeFilters.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#52615a]">
                Filtres actifs :
              </span>

              {activeFilters.map((filter) => (
                <Link
                  key={filter.key}
                  href={shopUrl({
                    [filter.key]: "",
                  })}
                  className="flex items-center gap-2 rounded-full border border-[#d5dfd9] bg-white px-3 py-2 text-xs transition-colors hover:border-gold"
                >
                  {filter.label}
                  <X size={13} />
                </Link>
              ))}

              <Link
                href="/boutique#catalogue"
                className="text-xs underline"
              >
                Tout effacer
              </Link>
            </div>
          )}

          {/* GRILLE */}

          {filtered.length ? (
            <div
              key={filterKey}
              className="shop-products-grid"
            >
              {filtered.map((product, index) => (
                <FadeIn
                  key={product.id}
                  delay={Math.min(index * 0.08, 0.4)}
                  className="h-full min-w-0"
                >
                  <ProductCard
                    product={product}
                    index={index}
                  />
                </FadeIn>
              ))}
            </div>
          ) : (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-5 rounded-2xl border border-dashed border-[#d5dfd9] bg-white p-8 text-center">
              <ShoppingBag
                size={42}
                strokeWidth={1.3}
                className="text-brand"
              />

              <h2>Aucun produit trouvé</h2>

              <p className="muted">
                Essayez de modifier vos filtres.
              </p>

              <Link
                href="/boutique#catalogue"
                className="btn"
              >
                Toute la collection
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* AMY */}

      <FadeIn>
        <section className="shop-amy-banner relative isolate overflow-hidden rounded-3xl bg-[#12402f] px-6 py-10 md:px-14 md:py-14">
          <div className="shop-amy-orb absolute -right-20 -top-24 -z-10 size-80 rounded-full bg-gold/20 blur-3xl" />

          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="flex max-w-xl flex-col gap-4">
              <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-gold">
                <Sparkles size={17} />
                Votre conseillère beauté IA
              </span>

              <h2 className="text-white!">
                Et si Amy trouvait votre
                prochaine coiffure ?
              </h2>

              <p className="text-sm leading-relaxed text-white/75">
                Importez votre photo, découvrez
                les coiffures adaptées à votre style
                et essayez virtuellement notre collection.
              </p>

              <Link
                href="/amy"
                className="btn gold self-start"
              >
                <ScanFace size={20} />
                Rencontrer Amy
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="shop-amy-icon hidden size-36 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-white/5 text-gold md:flex">
              <ScanFace
                size={70}
                strokeWidth={1}
              />
            </div>
          </div>
        </section>
      </FadeIn>

      {/* GALERIE */}

      <FadeIn>
        <section className="flex flex-col items-center gap-5 rounded-3xl bg-[#e3ece7] px-6 py-12 text-center">
          <h2>Besoin d&apos;inspiration ?</h2>

          <p className="muted">
            Découvrez les looks de notre communauté.
          </p>

          <Link href="/galerie" className="btn">
            Découvrir la galerie
            <ArrowRight size={18} />
          </Link>
        </section>
      </FadeIn>
    </div>
  );
}
