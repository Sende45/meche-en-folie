export const CATEGORIES = [
  {
    name: "Mèches",
    slug: "meches",
    image: "/images/categories/meches.jpg",
    description:
      "Straight, Body Wave, Loose Wave, Deep Curly et Kinky.",
    aliases: ["meche", "meches", "raw hair", "tissage", "tissages"],
  },
  {
    name: "Perruques",
    slug: "perruques",
    image: "/images/categories/perruques.jpg",
    description:
      "Perruques longues, carrés, Pixie Cut et bandeaux.",
    aliases: ["perruque", "perruques", "wig", "wigs"],
  },
  {
    name: "Frontales & Closures",
    slug: "frontales-closures",
    image: "/images/categories/frontales.jpg",
    description:
      "Différentes dimensions, textures et longueurs.",
    aliases: [
      "frontale",
      "frontales",
      "closure",
      "closures",
      "frontales & closures",
      "frontales et closures",
    ],
  },
  {
    name: "Accessoires",
    slug: "accessoires",
    image: "/images/categories/accessoires.jpg",
    description:
      "Accessoires capillaires et produits d'entretien.",
    aliases: ["accessoire", "accessoires"],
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
      (alias) => normalizeCategory(alias) === normalized
    )
  );
}

export function categoryUrl(value: string) {
  const category = findCategory(value);

  return `/boutique?categorie=${encodeURIComponent(
    category?.slug ?? value
  )}`;
}