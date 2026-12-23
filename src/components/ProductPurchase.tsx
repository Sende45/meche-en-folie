
"use client";

import { useState } from "react";
import { motion } from "motion/react";

import {
  ShoppingBag,
  Truck,
  PackageCheck,
} from "lucide-react";

import { addItem } from "@/app/actions/cart";
import { SubmitButton } from "@/components/SubmitButton";
import { PaymentMethods } from "@/components/PaymentMethods";
import { fcfa } from "@/lib/format";

type Variant = {
  id: string;
  label: string;
  price: number;
  stock: number;
};

type Props = {
  variants: Variant[];
  enabledPaymentMethods?: readonly string[];
};

export function ProductPurchase({
  variants,
  enabledPaymentMethods = [],
}: Props) {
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

      {/* VARIANTES */}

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
              aria-pressed={selectedId === variant.id}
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

      {/* PRIX ET DISPONIBILITÉ */}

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

      {/* AJOUT AU PANIER */}

      <SubmitButton>
        <ShoppingBag size={18} />
        Ajouter au panier
      </SubmitButton>

      {/* MOYENS DE PAIEMENT */}

      <div className="flex flex-col gap-5 rounded-2xl border border-[#d5dfd9] bg-white p-5">

        <PaymentMethods
          enabledMethods={enabledPaymentMethods}
        />

        <div className="h-px bg-[#d5dfd9]" />

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">

          <div className="flex items-center gap-2 text-xs text-[#52615a]">
            <Truck
              size={18}
              className="text-[#12402f]"
            />
            Livraison à Abidjan
          </div>

          <div className="flex items-center gap-2 text-xs text-[#52615a]">
            <PackageCheck
              size={18}
              className="text-[#12402f]"
            />
            Suivi de commande
          </div>

        </div>
      </div>

    </form>
  );
}
