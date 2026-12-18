
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { NEXT_STATUS } from "@/lib/format";
import {
  deleteImage,
  saveImage,
  saveImages,
} from "@/lib/upload";
import type { FormState } from "./auth";

// ==========================================
// GESTION DES COMMANDES
// ==========================================

export async function changeStatus(form: FormData) {
  await requireAdmin();

  const order = await db.order.findUniqueOrThrow({
    where: {
      id: String(form.get("orderId")),
    },
    include: {
      items: true,
    },
  });

  const status = NEXT_STATUS[order.status].find(
    (s) => s === form.get("status")
  );

  if (!status) return;

  await db.$transaction(async (tx) => {
    const changed = await tx.order.updateMany({
      where: {
        id: order.id,
        status: order.status,
      },
      data: {
        status,
        courierName:
          String(form.get("courierName") ?? "").trim() ||
          order.courierName,
        courierPhone:
          String(form.get("courierPhone") ?? "").trim() ||
          order.courierPhone,
      },
    });

    if (changed.count === 0) return;

    await tx.orderEvent.create({
      data: {
        orderId: order.id,
        status,
      },
    });

    // Annulation : remise des articles en stock

    if (
      status === "CANCELLED" &&
      order.status !== "PENDING"
    ) {
      for (const item of order.items) {
        if (item.variantId) {
          await tx.variant.updateMany({
            where: {
              id: item.variantId,
            },
            data: {
              stock: {
                increment: item.quantity,
              },
            },
          });
        }
      }
    }
  });

  revalidatePath("/admin", "layout");
}

// ==========================================
// VALIDATION DES PRODUITS
// ==========================================

const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nom requis")
    .max(100),

  category: z
    .string()
    .trim()
    .min(2, "Catégorie requise")
    .max(50),

  description: z
    .string()
    .trim()
    .max(1000),

  variants: z
    .string()
    .trim()
    .min(1, "Ajoutez au moins une variante"),
});

// Une variante par ligne : libellé ; prix ; stock

function parseVariants(text: string) {
  return text
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => {
      const [label, price, stock] = line
        .split(";")
        .map((s) => s.trim());

      const v = {
        label,
        price: Number(price),
        stock: Number(stock),
      };

      const valid =
        label &&
        Number.isInteger(v.price) &&
        v.price >= 100 &&
        v.price % 5 === 0 &&
        Number.isInteger(v.stock) &&
        v.stock >= 0;

      if (!valid) {
        throw new Error(
          `Ligne incorrecte : « ${line.trim()} » (prix multiple de 5, minimum 100)`
        );
      }

      return v;
    });
}

// ==========================================
// ENREGISTREMENT DES PRODUITS
// ==========================================

export async function saveProduct(
  _: FormState,
  form: FormData
): Promise<FormState> {
  await requireAdmin();

  const parsed = productSchema.safeParse(
    Object.fromEntries(form)
  );

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0].message,
    };
  }

  const { variants: text, ...data } = parsed.data;

  const id = String(form.get("id") ?? "");

  try {
    const variants = parseVariants(text);

    const previous = id
      ? await db.product.findUnique({
          where: { id },
          select: {
            imageUrl: true,
          },
        })
      : null;

    const imageUrl = await saveImage(
      form.get("image")
    );

    const fields = {
      ...data,
      active: form.get("active") === "on",
      ...(imageUrl && { imageUrl }),
    };

    await db.$transaction(async (tx) => {
      const product = id
        ? await tx.product.update({
            where: { id },
            data: fields,
          })
        : await tx.product.create({
            data: fields,
          });

      // Les variantes retirées sont masquées

      await tx.variant.updateMany({
        where: {
          productId: product.id,
        },
        data: {
          active: false,
        },
      });

      for (const v of variants) {
        await tx.variant.upsert({
          where: {
            productId_label: {
              productId: product.id,
              label: v.label,
            },
          },
          update: {
            ...v,
            active: true,
          },
          create: {
            ...v,
            productId: product.id,
          },
        });
      }
    });

    // Suppression de l'ancienne photo remplacée

    if (imageUrl) {
      await deleteImage(previous?.imageUrl);
    }
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Enregistrement impossible",
    };
  }

  revalidatePath("/", "layout");

  redirect("/admin/produits");
}

// ==========================================
// MODÉRATION DES AVIS CLIENTES
// ==========================================

export async function moderateReview(form: FormData) {
  await requireAdmin();

  await db.review.update({
    where: {
      id: String(form.get("id")),
    },
    data: {
      published:
        form.get("published") === "true",
    },
  });

  revalidatePath("/", "layout");
}

// ==========================================
// AJOUT MULTIPLE DE PHOTOS DANS LA GALERIE
// ==========================================

export async function addPhoto(form: FormData) {
  await requireAdmin();

  // Récupération de toutes les photos sélectionnées

  const files = form.getAll("images");

  // Compatibilité avec l'ancien formulaire

  const values = files.length
    ? files
    : form.getAll("image");

  const urls = await saveImages(values);

  if (urls.length === 0) return;

  const caption = String(
    form.get("caption") ?? ""
  )
    .trim()
    .slice(0, 100);

  const kind =
    form.get("kind") === "PARTENAIRE"
      ? ("PARTENAIRE" as const)
      : ("CLIENTE" as const);

  try {
    // Enregistrement de chaque photo dans Prisma

    await db.galleryPhoto.createMany({
      data: urls.map((url) => ({
        url,
        caption,
        kind,
      })),
    });
  } catch (error) {
    // Nettoyage de Cloudinary si
    // l'enregistrement en base échoue

    await Promise.all(
      urls.map((url) => deleteImage(url))
    );

    throw error;
  }

  revalidatePath("/admin/avis");
  revalidatePath("/galerie");
  revalidatePath("/", "layout");
}

// ==========================================
// SUPPRESSION INDIVIDUELLE D'UNE PHOTO
// ==========================================

export async function deletePhoto(form: FormData) {
  await requireAdmin();

  const photo = await db.galleryPhoto.delete({
    where: {
      id: String(form.get("id")),
    },
  });

  await deleteImage(photo.url);

  revalidatePath("/admin/avis");
  revalidatePath("/galerie");
  revalidatePath("/", "layout");
}
