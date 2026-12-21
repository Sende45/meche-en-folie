import { NextResponse } from "next/server";

import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";

import {
  AmyError,
  validatePhoto,
  verifyOrigin,
  readAmyBody,
  checkAmyQuota,
  generateHairstyle,
} from "@/lib/amy";

export const runtime = "nodejs";
export const maxDuration = 180;

function reply(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(request: Request) {
  try {
    verifyOrigin(request);

    const user = await getUser();

    if (!user) {
      return reply(
        { error: "Veuillez vous connecter." },
        401
      );
    }

    const body = await readAmyBody(request);

    if (body.consent !== true) {
      return reply(
        { error: "Votre consentement est nécessaire." },
        400
      );
    }

    const photo = validatePhoto(body.photo);

    const productId = body.productId;

    if (
      typeof productId !== "string" ||
      productId.length === 0 ||
      productId.length > 100
    ) {
      throw new AmyError("Produit invalide.");
    }

    const product = await db.product.findFirst({
      where: {
        id: productId,
        active: true,
        variants: {
          some: {
            active: true,
            stock: {
              gt: 0,
            },
          },
        },
      },
      select: {
        id: true,
        name: true,
        category: true,
        description: true,
      },
    });

    if (!product) {
      return reply(
        {
          error:
            "Ce produit n'est plus disponible.",
        },
        404
      );
    }

    if (/accessoire/i.test(product.category)) {
      return reply(
        {
          error:
            "Ce produit ne permet pas un essayage de coiffure.",
        },
        400
      );
    }

    checkAmyQuota(user.id, "essayage");

    const image = await generateHairstyle(
      photo,
      {
        name: product.name,
        category: product.category,
        description: product.description.slice(0, 1500),
      }
    );

    return reply({
      productId: product.id,
      name: product.name,
      image,
    });

  } catch (error) {
    if (error instanceof AmyError) {
      return reply(
        { error: error.message },
        error.status
      );
    }

    console.error("Amy essayage : erreur serveur");

    return reply(
      {
        error:
          "Impossible de générer votre essayage pour le moment.",
      },
      500
    );
  }
}