import { cookies } from "next/headers";
import { getUser } from "./auth";
import { db } from "./db";

// Visiteuse : panier gardé dans un cookie. Cliente connectée : panier en base.
type Line = { variantId: string; quantity: number };
const COOKIE = "panier";
const MAX_QTY = 10;
const MAX_LINES = 20;

async function readCookie(): Promise<Line[]> {
  try {
    const raw = JSON.parse((await cookies()).get(COOKIE)?.value ?? "[]");
    return (raw as Line[])
      .filter((l) => typeof l.variantId === "string" && Number.isInteger(l.quantity) && l.quantity > 0)
      .slice(0, MAX_LINES);
  } catch {
    return [];
  }
}

async function readLines(): Promise<Line[]> {
  const user = await getUser();
  return user ? db.cartItem.findMany({ where: { userId: user.id } }) : readCookie();
}

export async function getCart() {
  const lines = await readLines();
  const variants = await db.variant.findMany({
    where: { id: { in: lines.map((l) => l.variantId) }, active: true, product: { active: true } },
    include: { product: true },
    orderBy: { id: "asc" },
  });
  const items = variants.map((variant) => ({
    variant,
    quantity: lines.find((l) => l.variantId === variant.id)!.quantity,
  }));
  const subtotal = items.reduce((sum, i) => sum + i.variant.price * i.quantity, 0);
  return { items, subtotal };
}

export async function cartCount() {
  return (await readLines()).reduce((sum, l) => sum + l.quantity, 0);
}

// À appeler uniquement depuis une Server Action (écriture de cookie)
export async function setQuantity(variantId: string, quantity: number) {
  const q = Math.max(0, Math.min(MAX_QTY, Math.trunc(quantity) || 0));
  const user = await getUser();

  if (user) {
    const key = { userId_variantId: { userId: user.id, variantId } };
    if (q === 0) await db.cartItem.deleteMany({ where: { userId: user.id, variantId } });
    else await db.cartItem.upsert({ where: key, update: { quantity: q }, create: { userId: user.id, variantId, quantity: q } });
    return;
  }

  const lines = (await readCookie()).filter((l) => l.variantId !== variantId);
  if (q > 0) lines.push({ variantId, quantity: q });
  (await cookies()).set(COOKIE, JSON.stringify(lines.slice(-MAX_LINES)), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function addToCart(variantId: string) {
  const current = (await readLines()).find((l) => l.variantId === variantId)?.quantity ?? 0;
  await setQuantity(variantId, current + 1);
}

// Après connexion ou inscription : on transfère le panier du cookie vers le compte
export async function mergeCart(userId: string) {
  const lines = await readCookie();
  const valid = await db.variant.findMany({ where: { id: { in: lines.map((l) => l.variantId) } }, select: { id: true } });
  for (const { id } of valid) {
    const quantity = Math.min(MAX_QTY, lines.find((l) => l.variantId === id)!.quantity);
    await db.cartItem.upsert({
      where: { userId_variantId: { userId, variantId: id } },
      update: { quantity },
      create: { userId, variantId: id, quantity },
    });
  }
  (await cookies()).delete(COOKIE);
}
