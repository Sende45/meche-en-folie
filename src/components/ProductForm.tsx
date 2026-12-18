import { saveProduct } from "@/app/actions/admin";
import { ActionForm } from "./ActionForm";

type Props = {
  product?: {
    id: string; name: string; category: string; description: string; active: boolean;
    variants: { label: string; price: number; stock: number }[];
  };
};

export function ProductForm({ product }: Props) {
  return (
    <ActionForm action={saveProduct} submit="Enregistrer">
      <input type="hidden" name="id" value={product?.id ?? ""} />
      <label>Nom<input name="name" defaultValue={product?.name} required /></label>
      <label>Catégorie<input name="category" defaultValue={product?.category} placeholder="Perruques, Mèches, Soins…" required /></label>
      <label>Description<textarea name="description" defaultValue={product?.description} /></label>
      <label>
        Variantes, une par ligne : libellé ; prix ; stock
        <textarea
          name="variants"
          rows={5}
          placeholder={"16 pouces · Noir ; 45000 ; 5\n20 pouces · Noir ; 55000 ; 3"}
          defaultValue={product?.variants.map((v) => `${v.label} ; ${v.price} ; ${v.stock}`).join("\n")}
          required
        />
      </label>
      <label>Photo (JPG, PNG ou WebP)<input name="image" type="file" accept="image/jpeg,image/png,image/webp" /></label>
      <label className="check"><input type="checkbox" name="active" defaultChecked={product?.active ?? true} />Visible dans la boutique</label>
    </ActionForm>
  );
}
