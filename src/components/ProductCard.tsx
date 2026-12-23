
import Link from "next/link";
import {
  ArrowUpRight,
  ShoppingBag,
} from "lucide-react";

import { fcfa } from "@/lib/format";
import { ProductImageSlider } from "@/components/ProductImageSlider";

type Props = {
  product: {
    id: string;
    name: string;
    category?: string;
    imageUrl: string | null;
    images?: readonly {
      url: string;
      position?: number;
    }[];
    variants: {
      price: number;
      stock?: number;
      active?: boolean;
    }[];
  };
  index?: number;
};

export function ProductCard({
  product,
  index = 0,
}: Props) {
  const variants = product.variants.filter(
    (variant) => variant.active !== false
  );

  const available = variants.filter(
    (variant) =>
      variant.stock === undefined ||
      variant.stock > 0
  );

  const hasStock = available.length > 0;

  const priceVariants = hasStock
    ? available
    : variants;

  const minPrice = priceVariants.length
    ? Math.min(...priceVariants.map((v) => v.price))
    : null;

  const images = [
    ...(product.imageUrl ? [product.imageUrl] : []),
    ...(product.images ?? []).map((image) => image.url),
  ];

  return (
    <Link
      href={`/produit/${product.id}`}
      className="shop-product-card group flex h-full min-w-0 flex-col"
    >
      {/* IMAGE DU PRODUIT */}

      <div className="relative aspect-square overflow-hidden rounded-xl border border-[#d5dfd9] bg-white">
        <ProductImageSlider
          images={images}
          alt={product.name}
          interval={4000}
          delay={(index % 6) * 450}
          objectFit="contain"
          enableZoom={false}
        />

        {!hasStock && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold text-[#52615a]">
            Indisponible
          </span>
        )}

        <span className="absolute right-3 top-3 z-10 flex size-10 items-center justify-center rounded-full bg-white text-brand shadow-md transition-all duration-300 group-hover:rotate-12 group-hover:bg-gold">
          <ArrowUpRight size={19} />
        </span>
      </div>

      {/* INFORMATIONS DU PRODUIT */}

      <div className="flex flex-1 flex-col gap-2 px-1 py-4">
        {product.category && (
          <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#9a7945]">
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

        {/* BOUTON DÉCOUVRIR */}

        <div className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#d5dfd9] bg-white px-4 py-3 text-xs font-semibold text-brand transition-colors duration-300 group-hover:border-[#c5a572] group-hover:bg-[#e3ece7]">
          <ShoppingBag size={16} />
          Découvrir
        </div>

        <span className="shop-product-line h-px w-0 bg-gold transition-all duration-500 group-hover:w-full" />
      </div>
    </Link>
  );
}
