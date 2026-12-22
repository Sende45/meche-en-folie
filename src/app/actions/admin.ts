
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
  revalidatePath("/boutique");
}

// ==========================================
// VALIDATION DES PRODUITS
// ==========================================

const productSchema = z.object({
  name: z.string().trim().min(2, "Nom requis").max(100),

  category: z
    .string()
    .trim()
    .min(2, "Catégorie requise")
    .max(50),

  texture: z
    .string()
    .trim()
    .max(80)
    .optional()
    .default(""),

  description: z.string().trim().max(1000),

  variants: z
    .string()
    .trim()
    .min(1, "Ajoutez au moins une variante")
    .max(100000),
});

const variantRowSchema = z.object({
  label: z.string().trim().max(120),
  length: z.string().trim().max(3),
  color: z.string().trim().max(80),
  price: z.string().trim().min(1),
  stock: z.string().trim().min(1),
});

const variantsSchema = z
  .array(variantRowSchema)
  .min(1)
  .max(100);

// ==========================================
// TRAITEMENT DES VARIANTES
// ==========================================

function parseVariants(text: string) {
  let raw: unknown;

  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error("Format des variantes invalide.");
  }

  const parsed = variantsSchema.safeParse(raw);

  if (!parsed.success) {
    throw new Error(
      "Vérifiez les informations de vos variantes."
    );
  }

  const labels = new Set<string>();

  return parsed.data.map((row, index) => {
    const length = row.length
      ? Number(row.length)
      : null;

    const color = row.color || null;
    const price = Number(row.price);
    const stock = Number(row.stock);

    if (
      length !== null &&
      (
        !Number.isInteger(length) ||
        length < 1 ||
        length > 100
      )
    ) {
      throw new Error(
        `Longueur invalide pour la variante ${index + 1}.`
      );
    }

    if (
      !Number.isInteger(price) ||
      price < 100 ||
      price > 2147483645 ||
      price % 5 !== 0
    ) {
      throw new Error(
        `Prix invalide pour la variante ${index + 1}. Le prix doit être un multiple de 5, minimum 100 FCFA.`
      );
    }

    if (
      !Number.isInteger(stock) ||
      stock < 0 ||
      stock > 2147483647
    ) {
      throw new Error(
        `Stock invalide pour la variante ${index + 1}.`
      );
    }

    const generatedLabel = [
      length !== null
        ? `${length} pouces`
        : "",
      color ?? "",
    ]
      .filter(Boolean)
      .join(" · ");

    const label =
      row.label ||
      generatedLabel ||
      "Standard";

    if (labels.has(label)) {
      throw new Error(
        `La variante « ${label} » existe plusieurs fois.`
      );
    }

    labels.add(label);

    return {
      label,
      length,
      color,
      price,
      stock,
    };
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

  const {
    variants: text,
    texture,
    ...data
  } = parsed.data;

  const id = String(form.get("id") ?? "");

  let uploadedImage: string | null = null;
  let previousImage: string | null = null;

  try {
    const variants = parseVariants(text);

    if (id) {
      const previous = await db.product.findUnique({
        where: { id },
        select: {
          imageUrl: true,
        },
      });

      if (!previous) {
        return {
          error: "Produit introuvable.",
        };
      }

      previousImage = previous.imageUrl;
    }

    uploadedImage =
      (await saveImage(form.get("image"))) || null;

    const fields = {
      ...data,
      texture: texture || null,
      active: form.get("active") === "on",
      ...(uploadedImage
        ? { imageUrl: uploadedImage }
        : {}),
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

      // Désactivation des anciennes variantes.
      // Leurs identifiants sont conservés.

      await tx.variant.updateMany({
        where: {
          productId: product.id,
        },
        data: {
          active: false,
        },
      });

      for (const variant of variants) {
        await tx.variant.upsert({
          where: {
            productId_label: {
              productId: product.id,
              label: variant.label,
            },
          },

          update: {
            length: variant.length,
            color: variant.color,
            price: variant.price,
            stock: variant.stock,
            active: true,
          },

          create: {
            ...variant,
            productId: product.id,
            active: true,
          },
        });
      }
    });
  } catch (error) {
    // Nettoyage de la nouvelle photo si
    // l'enregistrement en base échoue.

    if (
      uploadedImage &&
      uploadedImage !== previousImage
    ) {
      try {
        await deleteImage(uploadedImage);
      } catch {
        console.error(
          "Impossible de nettoyer la photo importée."
        );
      }
    }

    return {
      error:
        error instanceof Error
          ? error.message
          : "Enregistrement impossible",
    };
  }

  // Suppression de l'ancienne photo après
  // confirmation de l'enregistrement.

  if (
    uploadedImage &&
    previousImage &&
    uploadedImage !== previousImage
  ) {
    try {
      await deleteImage(previousImage);
    } catch {
      console.error(
        "Impossible de supprimer l'ancienne photo."
      );
    }
  }

  revalidatePath("/", "layout");
  revalidatePath("/boutique");
  revalidatePath("/admin/produits");
  revalidatePath("/amy");

  if (id) {
    revalidatePath(`/produit/${id}`);
  }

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

  const files = form.getAll("images");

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
    await db.galleryPhoto.createMany({
      data: urls.map((url) => ({
        url,
        caption,
        kind,
      })),
    });
  } catch (error) {
    await Promise.allSettled(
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
