import Link from "next/link";
import {
  ArrowUpRight,
  ShoppingBag,
  ImageOff,
} from "lucide-react";

import { fcfa } from "@/lib/format";

type Props = {
  product: {
    id: string;
    name: string;
    category?: string;
    imageUrl: string | null;
    variants: {
      price: number;
      stock?: number;
      active?: boolean;
    }[];
  };
};

export function ProductCard({ product }: Props) {
  const variants = product.variants.filter(
    (variant) => variant.active !== false
  );

  const available = variants.filter(
    (variant) =>
      variant.stock === undefined || variant.stock > 0
  );

  const hasStock = available.length > 0;

  const priceVariants = hasStock
    ? available
    : variants;

  const minPrice = priceVariants.length
    ? Math.min(...priceVariants.map((v) => v.price))
    : null;

  return (
    <Link
      href={`/produit/${product.id}`}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#d5dfd9] bg-white transition-all duration-300 hover:border-[#c5a572] hover:shadow-lg"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-[#e3ece7]">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <ImageOff
              size={40}
              strokeWidth={1}
              className="text-brand/30"
            />
          </div>
        )}

        {!hasStock && (
          <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold text-[#52615a]">
            Indisponible
          </span>
        )}

        <div className="absolute bottom-3 right-3 flex size-10 items-center justify-center rounded-full bg-white text-brand shadow-md transition-colors group-hover:bg-gold">
          <ArrowUpRight size={20} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        {product.category && (
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7945]">
            {product.category}
          </span>
        )}

        <h3 className="line-clamp-2 font-sans! text-sm! font-semibold! leading-relaxed! md:text-base!">
          {product.name}
        </h3>

        <div className="mt-auto">
          {minPrice !== null ? (
            <>
              <p className="text-[10px] text-[#52615a]">
                À partir de
              </p>

              <strong className="text-base text-brand md:text-lg">
                {fcfa(minPrice)}
              </strong>
            </>
          ) : (
            <span className="muted">
              Prix non disponible
            </span>
          )}
        </div>

        <div className="flex items-center justify-center gap-2 rounded-full border border-brand px-3 py-3 text-xs font-semibold text-brand transition-colors group-hover:bg-brand group-hover:text-white">
          <ShoppingBag size={16} />
          Découvrir
        </div>
      </div>
    </Link>
  );
}