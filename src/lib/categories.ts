
export const CATEGORIES = [
  {
    name: "Mèches",
    slug: "meches",

    image:
      "https://res.cloudinary.com/lacnn0m0/image/upload/f_auto/q_auto/M%C3%A8ches.png",

    images: [
      "https://res.cloudinary.com/lacnn0m0/image/upload/f_auto/q_auto/M%C3%A8ches.png",
    ],

    description:
      "Straight, Body Wave, Loose Wave, Deep Curly et Kinky.",

    aliases: [
      "meche",
      "meches",
      "raw hair",
      "tissage",
      "tissages",
      "extensions",
    ],
  },

  {
    name: "Perruques",
    slug: "perruques",

    image:
      "https://res.cloudinary.com/lacnn0m0/image/upload/f_auto/q_auto/p%C3%A9rruques.png",

    images: [
      "https://res.cloudinary.com/lacnn0m0/image/upload/f_auto/q_auto/p%C3%A9rruques.png",
    ],

    description:
      "Perruques longues, carrés, Pixie Cut et bandeaux.",

    aliases: [
      "perruque",
      "perruques",
      "wig",
      "wigs",
      "perruque lace front",
      "perruques lace front",
      "lace front",
      "lace wig",
      "lace wigs",
      "perruque courte",
      "perruques courtes",
      "perruque longue",
      "perruques longues",
      "pixie cut",
      "bob wig",
    ],
  },

  {
    name: "Frontales & Closures",
    slug: "frontales-closures",

    image:
      "https://res.cloudinary.com/lacnn0m0/image/upload/f_auto/q_auto/Frontale_closures.png",

    images: [
      "https://res.cloudinary.com/lacnn0m0/image/upload/f_auto/q_auto/Frontale_closures.png",
    ],

    description:
      "Différentes dimensions, textures et longueurs.",

    aliases: [
      "frontale",
      "frontales",
      "closure",
      "closures",
      "frontales & closures",
      "frontales et closures",
      "lace frontal",
      "lace closure",
    ],
  },

  {
    name: "Accessoires",
    slug: "accessoires",

    image:
      "https://res.cloudinary.com/lacnn0m0/image/upload/f_auto/q_auto/Accessoires.png",

    images: [
      "https://res.cloudinary.com/lacnn0m0/image/upload/f_auto/q_auto/Accessoires.png",
    ],

    description:
      "Accessoires capillaires et produits d'entretien.",

    aliases: [
      "accessoire",
      "accessoires",
      "soin",
      "soins",
      "produits d'entretien",
      "accessoires capillaires",
    ],
  },
] as const;

export function normalizeCategory(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function findCategory(value: string) {
  const normalized = normalizeCategory(value);

  return CATEGORIES.find((category) =>
    [
      category.name,
      category.slug,
      ...category.aliases,
    ].some(
      (alias) =>
        normalizeCategory(alias) === normalized
    )
  );
}

export function categoryUrl(value: string) {
  const category = findCategory(value);

  return `/boutique?categorie=${encodeURIComponent(
    category?.slug ?? normalizeCategory(value)
  )}#catalogue`;
}
