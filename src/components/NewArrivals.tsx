import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getNewArrivals } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { FadeIn } from "@/components/animations/FadeIn";

export async function NewArrivals() {
  const products = await getNewArrivals(4);

  if (!products.length) return null;

  return (
    <section className="flex flex-col gap-8 py-12 md:py-16">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#9a7945]">
              À découvrir
            </span>

            <h2>Les nouveautés</h2>

            <p className="muted">
              Découvrez les derniers arrivages de notre collection.
            </p>
          </div>

          <Link
            href="/boutique?tri=recent"
            className="btn light"
          >
            Toutes les nouveautés
            <ArrowRight size={18} />
          </Link>
        </div>
      </FadeIn>

      <div className="grid">
        {products.map((product, index) => (
          <FadeIn
            key={product.id}
            delay={index * 0.08}
            className="h-full"
          >
            <ProductCard product={product} />
          </FadeIn>
        ))}
      </div>
    </section>
  );
}