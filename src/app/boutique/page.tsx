import type { Metadata } from "next";
import Link from "next/link";

import {
  Search,
  SlidersHorizontal,
  ShoppingBag,
  ArrowRight,
  ChevronRight,
} from "lucide-react";

import { db } from "@/lib/db";
import {
  CATEGORIES,
  findCategory,
} from "@/lib/categories";

import { CategoryCard } from "@/components/CategoryCard";
import { ProductCard } from "@/components/ProductCard";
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

  const selectedCategory = findCategory(categorie);

  const [products, databaseCategories] =
    await Promise.all([
      db.product.findMany({
        where: {
          active: true,
          ...(q && {
            OR: [
              {
                name: {
                  contains: q,
                  mode: "insensitive",
                },
              },
              {
                description: {
                  contains: q,
                  mode: "insensitive",
                },
              },
              {
                variants: {
                  some: {
                    active: true,
                    label: {
                      contains: q,
                      mode: "insensitive",
                    },
                  },
                },
              },
            ],
          }),
          ...(stock === "available" && {
            variants: {
              some: {
                active: true,
                stock: { gt: 0 },
              },
            },
          }),
        },
        include: {
          variants: {
            where: { active: true },
          },
        },
        orderBy: { createdAt: "desc" },
      }),

      db.product.findMany({
        where: { active: true },
        distinct: ["category"],
        select: { category: true },
      }),
    ]);

  const filtered = products.filter((product) => {
    if (!categorie) return true;

    if (selectedCategory) {
      return (
        findCategory(product.category)?.slug ===
        selectedCategory.slug
      );
    }

    return product.category === categorie;
  });

  function minPrice(product: (typeof products)[number]) {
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

    if (tri === "prix-asc" || tri === "prix-desc") {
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

  const otherCategories = databaseCategories
    .map((item) => item.category)
    .filter((category) => !findCategory(category));

  const categoryOptions = [
    ...CATEGORIES.map((category) => ({
      value: category.slug,
      label: category.name,
    })),
    ...otherCategories.map((category) => ({
      value: category,
      label: category,
    })),
  ];

  const currentCategory =
    selectedCategory?.slug ?? categorie;

  function shopUrl(category = "") {
    const query = new URLSearchParams();

    if (q) query.set("q", q);
    if (category) query.set("categorie", category);
    if (tri !== "recent") query.set("tri", tri);
    if (stock) query.set("stock", stock);

    return query.size
      ? `/boutique?${query.toString()}`
      : "/boutique";
  }

  return (
    <div className="flex flex-col gap-10 py-6 md:py-10">
      <nav
        aria-label="Fil d'Ariane"
        className="flex items-center gap-2 text-xs"
      >
        <Link href="/">Accueil</Link>
        <ChevronRight size={14} />
        <span>Boutique</span>
      </nav>

      <FadeIn>
        <section className="relative isolate flex min-h-[320px] flex-col justify-center overflow-hidden rounded-3xl bg-brand px-6 py-12 md:px-16">
          <div
            className="absolute inset-0 -z-20 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('/images/shop-banner.jpg')",
            }}
          />

          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0a2b1e]/95 via-[#12402f]/75 to-transparent" />

          <div className="flex max-w-xl flex-col gap-5">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
              Notre collection
            </span>

            <h1 className="text-white!">
              Trouvez votre style.
              <br />
              Révélez votre beauté.
            </h1>

            <p className="text-sm leading-relaxed text-white/80 md:text-base">
              Découvrez une collection pensée pour
              sublimer votre beauté au quotidien.
            </p>
          </div>
        </section>
      </FadeIn>

      <section className="flex flex-col gap-6">
        <FadeIn>
          <h2>Explorez nos univers</h2>
        </FadeIn>

        <div className="grid grid-cols-2! gap-4 lg:grid-cols-4!">
          {CATEGORIES.map((category, index) => (
            <FadeIn
              key={category.slug}
              delay={index * 0.08}
            >
              <CategoryCard category={category} />
            </FadeIn>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-[#d5dfd9] bg-white p-5 md:p-8">
        <div className="mb-6 flex items-center gap-3">
          <SlidersHorizontal size={22} />
          <h2 className="m-0! text-xl!">
            Rechercher et filtrer
          </h2>
        </div>

        <form
          action="/boutique"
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
              type="search"
              defaultValue={q}
              aria-label="Rechercher un produit"
              placeholder="Perruque, Body Wave, 18 pouces..."
              className="pl-12!"
            />
          </div>

          <div className="grid grid-cols-1! gap-4 md:grid-cols-3!">
            <label>
              Catégorie
              <select
                name="categorie"
                defaultValue={currentCategory}
              >
                <option value="">
                  Toutes les catégories
                </option>

                {categoryOptions.map((category) => (
                  <option
                    key={category.value}
                    value={category.value}
                  >
                    {category.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Trier par
              <select name="tri" defaultValue={tri}>
                <option value="recent">Nouveautés</option>
                <option value="prix-asc">
                  Prix croissant
                </option>
                <option value="prix-desc">
                  Prix décroissant
                </option>
                <option value="az">Nom : A à Z</option>
                <option value="za">Nom : Z à A</option>
              </select>
            </label>

            <label>
              Disponibilité
              <select name="stock" defaultValue={stock}>
                <option value="">Tous les produits</option>
                <option value="available">
                  En stock uniquement
                </option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="submit" className="btn">
              <Search size={18} />
              Appliquer les filtres
            </button>

            <Link href="/boutique" className="btn light">
              Réinitialiser
            </Link>
          </div>
        </form>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href={shopUrl()}
            className={`btn ${categorie ? "light" : ""}`}
          >
            Tout
          </Link>

          {categoryOptions.map((category) => (
            <Link
              key={category.value}
              href={shopUrl(category.value)}
              className={`btn ${
                currentCategory === category.value
                  ? ""
                  : "light"
              }`}
            >
              {category.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <div>
          <h2>
            {selectedCategory?.name ||
              categorie ||
              "Tous nos produits"}
          </h2>

          <p className="muted mt-2">
            {filtered.length} produit(s)
          </p>
        </div>

        {filtered.length ? (
          <div className="grid">
            {filtered.map((product, index) => (
              <FadeIn
                key={product.id}
                delay={Math.min(index * 0.05, 0.3)}
                className="h-full"
              >
                <ProductCard product={product} />
              </FadeIn>
            ))}
          </div>
        ) : (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-5 rounded-3xl border border-dashed border-[#d5dfd9] bg-white p-8 text-center">
            <ShoppingBag size={42} className="text-brand" />

            <h2>Aucun produit trouvé</h2>

            <p className="muted">
              Découvrez les autres produits de notre collection.
            </p>

            <Link href="/boutique" className="btn">
              Toute la collection
            </Link>
          </div>
        )}
      </section>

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