import Link from "next/link";
import { fcfa } from "@/lib/format";

type Props = {
  product: { id: string; name: string; imageUrl: string | null; variants: { price: number }[] };
};

export function ProductCard({ product }: Props) {
  const min = Math.min(...product.variants.map((v) => v.price));
  return (
    <Link href={`/produit/${product.id}`}>
      {product.imageUrl ? <img className="photo" src={product.imageUrl} alt={product.name} /> : <div className="photo" />}
      <strong>{product.name}</strong>
      <div className="muted">{product.variants.length ? `Dès ${fcfa(min)}` : "Indisponible"}</div>
    </Link>
  );
}
