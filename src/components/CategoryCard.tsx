import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categoryUrl } from "@/lib/categories";

type Props = {
  category: {
    name: string;
    slug: string;
    image: string;
    description: string;
  };
};

export function CategoryCard({ category }: Props) {
  return (
    <Link
      href={categoryUrl(category.slug)}
      className="group relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-2xl bg-[#12402f]"
    >
      <div
        className="absolute inset-0 -z-20 bg-cover bg-center transition-transform duration-700 motion-safe:group-hover:scale-110"
        style={{
          backgroundImage: `url("${category.image}")`,
        }}
      />

      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0a2b1e] via-[#0a2b1e]/40 to-transparent" />

      <div className="flex flex-col gap-3 p-5 md:p-7">
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c5a572]">
          Mèches en Folie
        </span>

        <h3 className="text-xl! text-white! md:text-2xl!">
          {category.name}
        </h3>

        <p className="text-xs leading-relaxed text-white/80">
          {category.description}
        </p>

        <div className="flex items-center justify-between border-t border-white/25 pt-4">
          <span className="text-xs font-semibold text-white">
            Découvrir
          </span>

          <span className="flex size-9 items-center justify-center rounded-full bg-white text-brand transition-colors group-hover:bg-gold">
            <ArrowUpRight size={18} />
          </span>
        </div>
      </div>
    </Link>
  );
}