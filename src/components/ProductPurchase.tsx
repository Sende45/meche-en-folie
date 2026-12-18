"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ShoppingBag } from "lucide-react";
import { addItem } from "@/app/actions/cart";
import { SubmitButton } from "@/components/SubmitButton";
import { fcfa } from "@/lib/format";

type Variant = {
  id: string;
  label: string;
  price: number;
  stock: number;
};

export function ProductPurchase({
  variants,
}: {
  variants: Variant[];
}) {
  const [selectedId, setSelectedId] = useState(
    variants.find((v) => v.stock > 0)?.id ?? ""
  );

  const selected = variants.find(
    (v) => v.id === selectedId
  );

  if (!variants.some((v) => v.stock > 0)) {
    return (
      <div className="rounded-xl bg-red-50 p-4 text-red-700">
        Ce produit est actuellement en rupture de stock.
      </div>
    );
  }

  return (
    <form action={addItem} className="space-y-6">
      <input
        type="hidden"
        name="variantId"
        value={selectedId}
      />

      <div>
        <h3 className="mb-3 font-semibold">
          Choisissez votre variante
        </h3>

        <div className="space-y-3">
          {variants.map((variant) => (
            <motion.button
              key={variant.id}
              type="button"
              whileTap={{ scale: 0.98 }}
              disabled={variant.stock <= 0}
              onClick={() => setSelectedId(variant.id)}
              className={`flex w-full items-center justify-between
                rounded-xl border p-4 transition-all
                disabled:cursor-not-allowed disabled:opacity-40
                ${
                  selectedId === variant.id
                    ? "border-[#12402f] bg-[#e3ece7]"
                    : "border-gray-200 bg-white"
                }`}
            >
              <span>{variant.label}</span>

              <strong>{fcfa(variant.price)}</strong>
            </motion.button>
          ))}
        </div>
      </div>

      {selected && (
        <motion.div
          key={selected.id}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="text-3xl font-bold text-[#12402f]">
            {fcfa(selected.price)}
          </p>

          <p className="mt-2 text-sm text-gray-500">
            {selected.stock <= 2
              ? `Plus que ${selected.stock} en stock`
              : "Disponible en stock"}
          </p>
        </motion.div>
      )}

      <SubmitButton>
        <ShoppingBag size={18} />
        Ajouter au panier
      </SubmitButton>
    </form>
  );
}