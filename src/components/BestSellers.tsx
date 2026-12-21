import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getBestSellers } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { FadeIn } from "@/components/animations/FadeIn";

export async function BestSellers() {
  const products = await getBestSellers(4);

  if (!products.length) return null;

  return (
    <section className="flex flex-col gap-8 py-12 md:py-16">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#9a7945]">
              Les favoris de nos clientes
            </span>

            <h2>Nos meilleures ventes</h2>

            <p className="muted">
              Découvrez les modèles les plus appréciés.
            </p>
          </div>

          <Link href="/boutique" className="btn light">
            Voir la collection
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