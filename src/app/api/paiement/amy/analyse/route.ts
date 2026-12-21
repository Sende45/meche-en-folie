import { NextResponse } from "next/server";

import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";

import {
  AmyError,
  AMY_STYLES,
  AMY_TEXTURES,
  validatePhoto,
  verifyOrigin,
  readAmyBody,
  checkAmyQuota,
  askAmy,
} from "@/lib/amy";

export const runtime = "nodejs";
export const maxDuration = 60;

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

    const style = body.style;
    const texture = body.texture;
    const budget = body.budget;

    if (
      typeof style !== "string" ||
      !AMY_STYLES.includes(style) ||
      typeof texture !== "string" ||
      !AMY_TEXTURES.includes(texture)
    ) {
      throw new AmyError("Préférences invalides.");
    }

    if (
      budget !== null &&
      (
        typeof budget !== "number" ||
        !Number.isSafeInteger(budget) ||
        budget <= 0 ||
        budget > 10000000
      )
    ) {
      throw new AmyError("Budget invalide.");
    }

    const variantFilter = {
      active: true,
      stock: { gt: 0 },
      ...(typeof budget === "number"
        ? { price: { lte: budget } }
        : {}),
    };

    const products = await db.product.findMany({
      where: {
        active: true,
        variants: {
          some: variantFilter,
        },
      },
      select: {
        id: true,
        name: true,
        category: true,
        description: true,
        imageUrl: true,
        variants: {
          where: variantFilter,
          select: {
            label: true,
            price: true,
          },
          orderBy: {
            price: "asc",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 100,
    });

    const catalog = products
      .filter((product) => product.variants.length > 0)
      .map((product) => ({
        id: product.id,
        name: product.name,
        category: product.category,
        description: product.description.slice(0, 700),
        imageUrl: product.imageUrl,
        price: product.variants[0].price,
        variants: product.variants.slice(0, 20),
      }));

    checkAmyQuota(user.id, "analyse");

    const prompt = `
Analyse cette photo pour proposer des idées de coiffures.

Préférences de la cliente :
Style : ${style}
Texture : ${texture}
Budget maximum : ${budget ?? "Non défini"} FCFA.

Catalogue disponible :
${JSON.stringify(
  catalog.map(({ imageUrl, ...product }) => product)
)}

Donne un conseil personnalisé sur les coiffures,
les volumes, les longueurs et les textures.

Si la photo est inutilisable ou ne contient pas
de portrait exploitable, demande une nouvelle photo
et ne recommande aucun produit.

Sélectionne au maximum trois produits du catalogue
adaptés aux préférences et au budget.

Ne recommande pas d'accessoires pour un essayage
de coiffure.

Ne crée aucun produit fictif.

Si aucun produit ne correspond, donne uniquement
des conseils généraux.

Retourne exclusivement cet objet JSON :

{
  "advice": "Conseils personnalisés en français",
  "recommendations": [
    {
      "id": "Identifiant exact du produit",
      "reason": "Pourquoi ce produit est recommandé",
      "style": "Description courte de la coiffure"
    }
  ]
}
    `;

    const raw = await askAmy(photo.dataUrl, prompt);

    if (!raw || typeof raw !== "object") {
      throw new AmyError("Réponse Amy invalide.", 502);
    }

    const result = raw as Record<string, unknown>;

    const advice =
      typeof result.advice === "string"
        ? result.advice.slice(0, 4000)
        : "";

    if (!advice) {
      throw new AmyError("Aucun conseil reçu.", 502);
    }

    const recommendations = [];

    const seen = new Set<string>();

    if (Array.isArray(result.recommendations)) {
      for (const recommendation of result.recommendations) {
        if (
          !recommendation ||
          typeof recommendation.id !== "string" ||
          seen.has(recommendation.id)
        ) {
          continue;
        }

        const product = catalog.find(
          (item) => item.id === recommendation.id
        );

        if (!product) continue;

        seen.add(product.id);

        recommendations.push({
          id: product.id,
          name: product.name,
          category: product.category,
          imageUrl: product.imageUrl,
          price: product.price,
          reason:
            typeof recommendation.reason === "string"
              ? recommendation.reason.slice(0, 700)
              : "Découvrez ce modèle de notre collection.",
          style:
            typeof recommendation.style === "string"
              ? recommendation.style.slice(0, 300)
              : product.name,
        });

        if (recommendations.length >= 3) break;
      }
    }

    return reply({
      advice,
      recommendations,
    });

  } catch (error) {
    if (error instanceof AmyError) {
      return reply(
        { error: error.message },
        error.status
      );
    }

    console.error("Amy analyse : erreur serveur");

    return reply(
      {
        error:
          "Amy est temporairement indisponible. Réessayez plus tard.",
      },
      500
    );
  }
}