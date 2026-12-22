
"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { saveProduct } from "@/app/actions/admin";
import { ActionForm } from "./ActionForm";

type VariantRow = {
  label: string;
  length: string;
  color: string;
  price: string;
  stock: string;
};

type Props = {
  categories?: string[];
  textures?: string[];
  product?: {
    id: string;
    name: string;
    category: string;
    texture?: string | null;
    description: string;
    active: boolean;
    variants: {
      label: string;
      length?: number | null;
      color?: string | null;
      price: number;
      stock: number;
      active?: boolean;
    }[];
  };
};

function emptyVariant(): VariantRow {
  return {
    label: "",
    length: "",
    color: "",
    price: "",
    stock: "0",
  };
}

export function ProductForm({
  product,
  categories = [],
  textures = [],
}: Props) {
  const [variants, setVariants] = useState<VariantRow[]>(() => {
    const existing = product?.variants
      .filter((v) => v.active !== false)
      .map((v) => ({
        label: v.label,
        length: v.length?.toString() ?? "",
        color: v.color ?? "",
        price: String(v.price),
        stock: String(v.stock),
      }));

    return existing?.length
      ? existing
      : [emptyVariant()];
  });

  function updateVariant(
    index: number,
    field: keyof VariantRow,
    value: string
  ) {
    setVariants((previous) =>
      previous.map((variant, i) =>
        i === index
          ? { ...variant, [field]: value }
          : variant
      )
    );
  }

  function addVariant() {
    setVariants((previous) => [
      ...previous,
      emptyVariant(),
    ]);
  }

  function removeVariant(index: number) {
    setVariants((previous) =>
      previous.length > 1
        ? previous.filter((_, i) => i !== index)
        : previous
    );
  }

  return (
    <ActionForm
      action={saveProduct}
      submit="Enregistrer"
    >
      <input
        type="hidden"
        name="id"
        value={product?.id ?? ""}
      />

      <label>
        Nom du produit
        <input
          name="name"
          defaultValue={product?.name}
          maxLength={100}
          required
        />
      </label>

      <label>
        Catégorie
        <input
          name="category"
          list="product-categories"
          defaultValue={product?.category}
          placeholder="Saisir ou choisir une catégorie"
          maxLength={50}
          required
        />

        <datalist id="product-categories">
          {categories.map((category) => (
            <option key={category} value={category} />
          ))}
        </datalist>
      </label>

      <label>
        Texture (facultative)
        <input
          name="texture"
          list="product-textures"
          defaultValue={product?.texture ?? ""}
          placeholder="Ex. Body Wave, Water Wave..."
          maxLength={80}
        />

        <datalist id="product-textures">
          {textures.map((texture) => (
            <option key={texture} value={texture} />
          ))}
        </datalist>
      </label>

      <label>
        Description
        <textarea
          name="description"
          rows={4}
          maxLength={1000}
          defaultValue={product?.description}
        />
      </label>

      <input
        type="hidden"
        name="variants"
        value={JSON.stringify(variants)}
      />

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-sans! text-base! font-semibold!">
            Variantes du produit
          </h3>

          <span className="rounded-full bg-[#e3ece7] px-3 py-1 text-xs text-brand">
            {variants.length} variante(s)
          </span>
        </div>

        {variants.map((variant, index) => (
          <div
            key={index}
            className="flex flex-col gap-4 rounded-2xl border border-[#d5dfd9] bg-[#f6f8f6] p-4"
          >
            <div className="flex items-center justify-between">
              <strong className="text-sm text-brand">
                Variante {index + 1}
              </strong>

              <button
                type="button"
                disabled={variants.length === 1}
                onClick={() => removeVariant(index)}
                aria-label={`Retirer la variante ${index + 1}`}
                className="rounded-full bg-red-50 p-2 text-red-600 transition-colors hover:bg-red-100 disabled:opacity-30"
              >
                <Trash2 size={17} />
              </button>
            </div>

            <label>
              Libellé personnalisé
              <input
                value={variant.label}
                onChange={(e) =>
                  updateVariant(
                    index,
                    "label",
                    e.target.value
                  )
                }
                placeholder="Automatique si laissé vide"
                maxLength={120}
              />
            </label>

            <div className="grid grid-cols-2! gap-3">
              <label>
                Longueur (pouces)
                <input
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  value={variant.length}
                  onChange={(e) =>
                    updateVariant(
                      index,
                      "length",
                      e.target.value
                    )
                  }
                  placeholder="16"
                />
              </label>

              <label>
                Couleur
                <input
                  value={variant.color}
                  onChange={(e) =>
                    updateVariant(
                      index,
                      "color",
                      e.target.value
                    )
                  }
                  placeholder="Noir naturel"
                  maxLength={80}
                />
              </label>

              <label>
                Prix (FCFA)
                <input
                  type="number"
                  min={100}
                  max={2147483645}
                  step={5}
                  value={variant.price}
                  onChange={(e) =>
                    updateVariant(
                      index,
                      "price",
                      e.target.value
                    )
                  }
                  required
                />
              </label>

              <label>
                Stock
                <input
                  type="number"
                  min={0}
                  max={2147483647}
                  step={1}
                  value={variant.stock}
                  onChange={(e) =>
                    updateVariant(
                      index,
                      "stock",
                      e.target.value
                    )
                  }
                  required
                />
              </label>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={addVariant}
          className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-brand p-4 text-sm font-semibold text-brand transition-colors hover:bg-[#e3ece7]"
        >
          <Plus size={18} />
          Ajouter une variante
        </button>

        <p className="text-xs text-[#52615a]">
          Stock total :{" "}
          {variants.reduce(
            (total, variant) =>
              total + (Number(variant.stock) || 0),
            0
          )}{" "}
          unité(s)
        </p>
      </div>

      <label>
        Photo principale (JPG, PNG ou WebP)
        <input
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
        />
      </label>

      <label className="check">
        <input
          type="checkbox"
          name="active"
          defaultChecked={product?.active ?? true}
        />
        Visible dans la boutique
      </label>
    </ActionForm>
  );
}
