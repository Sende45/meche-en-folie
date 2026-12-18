import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  }),
});

async function main() {
  const name = process.env.ADMIN_NAME || "Gérante";
  const phone = process.env.ADMIN_PHONE
    ?.replace(/[\s.-]/g, "")
    .replace(/^\+225/, "");

  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (
    !phone ||
    !/^\d{10}$/.test(phone) ||
    !email ||
    !password ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new Error(
      "Vérifiez les identifiants ADMIN dans .env"
    );
  }

  const existingAdmin = await db.user.findFirst({
    where: { role: "ADMIN" },
  });

  if (existingAdmin) {
    console.log("Un administrateur existe déjà.");
    return;
  }

  const existingUser = await db.user.findUnique({
    where: { phone },
  });

  if (existingUser) {
    throw new Error("Ce numéro est déjà utilisé.");
  }

  await db.user.create({
    data: {
      name,
      phone,
      email,
      passwordHash: await bcrypt.hash(password, 12),
      commune: "Cocody",
      landmark: "Boutique",
      role: "ADMIN",
    },
  });

  console.log("Compte administrateur créé.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());