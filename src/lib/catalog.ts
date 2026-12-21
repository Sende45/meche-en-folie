import { db } from "@/lib/db";

export async function getNewArrivals(limit = 4) {
  return db.product.findMany({
    where: {
      active: true,
      variants: {
        some: {
          active: true,
          stock: { gt: 0 },
        },
      },
    },
    include: {
      variants: {
        where: { active: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getBestSellers(limit = 4) {
  const sales = await db.orderItem.groupBy({
    by: ["variantId"],
    where: {
      variantId: { not: null },
      order: {
        status: "DELIVERED",
      },
    },
    _sum: {
      quantity: true,
    },
  });

  const quantities = new Map(
    sales.flatMap((sale) =>
      sale.variantId
        ? [[sale.variantId, sale._sum.quantity ?? 0] as const]
        : []
    )
  );

  if (quantities.size === 0) return [];

  const variants = await db.variant.findMany({
    where: {
      id: { in: [...quantities.keys()] },
    },
    select: {
      id: true,
      productId: true,
    },
  });

  const productSales = new Map<string, number>();

  for (const variant of variants) {
    const previous =
      productSales.get(variant.productId) ?? 0;

    productSales.set(
      variant.productId,
      previous + (quantities.get(variant.id) ?? 0)
    );
  }

  const products = await db.product.findMany({
    where: {
      id: { in: [...productSales.keys()] },
      active: true,
      variants: {
        some: {
          active: true,
          stock: { gt: 0 },
        },
      },
    },
    include: {
      variants: {
        where: { active: true },
      },
    },
  });

  return products
    .sort(
      (a, b) =>
        (productSales.get(b.id) ?? 0) -
        (productSales.get(a.id) ?? 0)
    )
    .slice(0, limit);
}