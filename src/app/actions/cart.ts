"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCart, setQuantity } from "@/lib/cart";

const MAX_QTY = 10;

function refreshCart() {
  revalidatePath("/", "layout");
  revalidatePath("/panier");
  revalidatePath("/commande");
}

// Ajouter un article au panier
export async function addItem(formData: FormData): Promise<void> {
  const variantId = formData.get("variantId");

  if (typeof variantId !== "string" || !variantId.trim()) {
    return;
  }

  const variant = await db.variant.findFirst({
    where: {
      id: variantId,
      active: true,
      product: {
        active: true,
      },
    },
    select: {
      id: true,
      stock: true,
    },
  });

  if (!variant || variant.stock <= 0) {
    return;
  }

  const { items } = await getCart();

  const current =
    items.find((item) => item.variant.id === variantId)
      ?.quantity ?? 0;

  const quantity = Math.min(
    current + 1,
    variant.stock,
    MAX_QTY
  );

  if (quantity <= current) {
    return;
  }

  await setQuantity(variantId, quantity);

  refreshCart();
}

// Modifier la quantité d'un article
export async function updateItem(
  formData: FormData
): Promise<void> {
  const variantId = formData.get("variantId");
  const rawQuantity = formData.get("quantity");

  if (
    typeof variantId !== "string" ||
    !variantId.trim() ||
    typeof rawQuantity !== "string" ||
    !rawQuantity.trim()
  ) {
    return;
  }

  const requestedQuantity = Number(rawQuantity);

  if (
    !Number.isInteger(requestedQuantity) ||
    requestedQuantity < 0
  ) {
    return;
  }

  // Supprimer l'article si la quantité est à zéro
  if (requestedQuantity === 0) {
    await setQuantity(variantId, 0);
    refreshCart();
    return;
  }

  const variant = await db.variant.findFirst({
    where: {
      id: variantId,
      active: true,
      product: {
        active: true,
      },
    },
    select: {
      id: true,
      stock: true,
    },
  });

  if (!variant || variant.stock <= 0) {
    await setQuantity(variantId, 0);
    refreshCart();
    return;
  }

  const quantity = Math.min(
    requestedQuantity,
    variant.stock,
    MAX_QTY
  );

  await setQuantity(variantId, quantity);

  refreshCart();
}

// Supprimer directement un article
export async function removeItem(
  formData: FormData
): Promise<void> {
  const variantId = formData.get("variantId");

  if (typeof variantId !== "string" || !variantId.trim()) {
    return;
  }

  await setQuantity(variantId, 0);

  refreshCart();
}