
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { categoryUrl } from "@/lib/categories";
import { ProductImageSlider } from "@/components/ProductImageSlider";

type Props = {
  category: {
    name: string;
    slug: string;
    image: string;
    images?: readonly string[];
    description: string;
  };
  index?: number;
};

export function CategoryCard({
  category,
  index = 0,
}: Props) {
  const images = [
    category.image,
    ...(category.images ?? []),
  ];

  return (
    <Link
      href={categoryUrl(category.slug)}
      className="shop-category-card group relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-2xl bg-[#12402f]"
    >
      <div className="absolute inset-0 -z-20">
        <ProductImageSlider
          images={images}
          alt={category.name}
          interval={5000}
          delay={index * 800}
          showIndicators={false}
        />
      </div>

      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0a2b1e] via-[#0a2b1e]/40 to-transparent transition-opacity duration-500 group-hover:opacity-90" />

      <div className="absolute left-5 top-5 flex size-9 items-center justify-center rounded-full border border-white/40 bg-black/10 text-xs font-semibold text-white backdrop-blur-md">
        0{index + 1}
      </div>

      <div className="shop-category-shine pointer-events-none absolute inset-0" />

      <div className="relative flex flex-col gap-3 p-4 md:p-7">
        <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#c5a572] md:text-[10px]">
          Mèches en Folie
        </span>

        <h3 className="shop-category-title text-lg! text-white! transition-transform duration-500 md:text-2xl!">
          {category.name}
        </h3>

        <p className="text-[11px] leading-relaxed text-white/80 md:text-xs">
          {category.description}
        </p>

        <div className="h-px w-full bg-white/25">
          <div className="h-full w-0 bg-gold transition-all duration-700 group-hover:w-full" />
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-xs font-semibold text-white">
            Découvrir
          </span>

          <span className="flex size-9 items-center justify-center rounded-full bg-white text-brand transition-all duration-500 group-hover:rotate-12 group-hover:bg-gold">
            <ArrowUpRight size={18} />
          </span>
        </div>
      </div>
    </Link>
  );
}
