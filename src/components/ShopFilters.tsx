
"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  RotateCcw,
} from "lucide-react";

type Props = {
  q: string;
  categorie: string;
  tri: string;
  stock: string;
  texture: string;
  longueur: string;
  prixMin: string;
  prixMax: string;

  categories: {
    value: string;
    label: string;
  }[];

  textures: string[];
  lengths: string[];
};

export function ShopFilters({
  q,
  categorie,
  tri,
  stock,
  texture,
  longueur,
  prixMin,
  prixMax,
  categories,
  textures,
  lengths,
}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <aside className="min-w-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="shop-filter-panel"
        onClick={() => setOpen(!open)}
        className="mb-4 flex w-full items-center justify-between rounded-xl border border-[#d5dfd9] bg-white p-4 text-sm font-semibold text-brand lg:hidden"
      >
        <span className="flex items-center gap-2">
          <SlidersHorizontal size={19} />
          Filtrer les produits
        </span>

        <ChevronDown
          size={18}
          className={`transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        id="shop-filter-panel"
        className={`shop-filter-panel rounded-2xl border border-[#d5dfd9] bg-white p-5 ${
          open ? "block" : "hidden"
        } lg:block`}
      >
        <div className="mb-6 flex items-center gap-3">
          <SlidersHorizontal size={20} />

          <h2 className="m-0! font-sans! text-base! font-semibold!">
            Filtres
          </h2>
        </div>

        <form
          action="/boutique#catalogue"
          method="GET"
          className="flex flex-col gap-5"
        >
          <input
            type="hidden"
            name="tri"
            value={tri}
          />

          {/* RECHERCHE */}

          <div className="relative">
            <button
              type="submit"
              aria-label="Lancer la recherche"
              title="Rechercher"
              className="absolute left-1 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#52615a] transition-colors hover:bg-[#e3ece7] hover:text-brand"
            >
              <Search size={17} />
            </button>

            <input
              type="search"
              name="q"
              defaultValue={q}
              aria-label="Rechercher"
              placeholder="Rechercher..."
              maxLength={100}
              autoComplete="off"
              className="pl-10! text-xs!"
            />
          </div>

          {/* CATÉGORIES DYNAMIQUES */}

          <details open className="shop-filter-group">
            <summary>Catégories</summary>

            <div className="flex flex-col gap-3 pt-4">
              <label className="shop-radio">
                <input
                  type="radio"
                  name="categorie"
                  value=""
                  defaultChecked={!categorie}
                />
                Toutes les catégories
              </label>

              {categories.map((category) => (
                <label
                  key={category.value}
                  className="shop-radio"
                >
                  <input
                    type="radio"
                    name="categorie"
                    value={category.value}
                    defaultChecked={
                      categorie === category.value
                    }
                  />

                  {category.label}
                </label>
              ))}

              {categories.length === 0 && (
                <p className="text-xs text-[#52615a]">
                  Aucune catégorie disponible.
                </p>
              )}
            </div>
          </details>

          {/* TEXTURES DYNAMIQUES */}

          {(textures.length > 0 || texture) && (
            <details open className="shop-filter-group">
              <summary>Textures</summary>

              <div className="flex flex-col gap-3 pt-4">
                <label className="shop-radio">
                  <input
                    type="radio"
                    name="texture"
                    value=""
                    defaultChecked={!texture}
                  />
                  Toutes
                </label>

                {textures.map((item) => (
                  <label
                    key={item}
                    className="shop-radio"
                  >
                    <input
                      type="radio"
                      name="texture"
                      value={item}
                      defaultChecked={
                        texture.toLowerCase() ===
                        item.toLowerCase()
                      }
                    />

                    {item}
                  </label>
                ))}
              </div>
            </details>
          )}

          {/* PRIX */}

          <details open className="shop-filter-group">
            <summary>Prix (FCFA)</summary>

            <div className="flex gap-2 pt-4">
              <label className="min-w-0 flex-1 text-xs">
                Min.

                <input
                  name="prixMin"
                  type="number"
                  min="0"
                  step="1"
                  defaultValue={prixMin}
                  placeholder="0"
                  className="min-w-0 px-2! text-xs!"
                />
              </label>

              <label className="min-w-0 flex-1 text-xs">
                Max.

                <input
                  name="prixMax"
                  type="number"
                  min="0"
                  step="1"
                  defaultValue={prixMax}
                  placeholder="Sans limite"
                  className="min-w-0 px-2! text-xs!"
                />
              </label>
            </div>
          </details>

          {/* LONGUEURS DYNAMIQUES */}

          {(lengths.length > 0 || longueur) && (
            <details open className="shop-filter-group">
              <summary>Longueurs</summary>

              <div className="pt-4">
                <select
                  name="longueur"
                  defaultValue={longueur}
                  aria-label="Longueur"
                  className="text-xs!"
                >
                  <option value="">Toutes</option>

                  {lengths.map((length) => (
                    <option
                      key={length}
                      value={length}
                    >
                      {length} pouces
                    </option>
                  ))}
                </select>
              </div>
            </details>
          )}

          {/* DISPONIBILITÉ */}

          <details open className="shop-filter-group">
            <summary>Disponibilité</summary>

            <label className="shop-radio pt-4">
              <input
                type="checkbox"
                name="stock"
                value="available"
                defaultChecked={
                  stock === "available"
                }
              />

              En stock uniquement
            </label>
          </details>

          {/* VALIDATION */}

          <button
            type="submit"
            className="btn full"
          >
            Appliquer
          </button>

          <Link
            href="/boutique#catalogue"
            className="flex items-center justify-center gap-2 text-xs font-medium"
          >
            <RotateCcw size={14} />
            Réinitialiser
          </Link>
        </form>
      </div>
    </aside>
  );
}
