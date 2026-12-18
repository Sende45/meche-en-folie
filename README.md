# Mèches en Folie

Boutique en ligne : Next.js, PostgreSQL, Prisma, paiement CinetPay.

## Installation (Node.js 20.19 ou plus, PostgreSQL)

1. `npm install`
2. Copier `.env.example` en `.env` et remplir les valeurs.
3. Créer la base PostgreSQL nommée `meches`.
4. `npx prisma migrate dev --name init` (crée les tables)
5. `npx prisma generate`
6. `npm run db:seed` (compte gérante et produits d'exemple)
7. `npm run dev` puis ouvrir http://localhost:3000

Placer le logo de la boutique dans `public/logo.png`.

## Photos (Cloudinary)

1. Créer un compte sur cloudinary.com.
2. Copier le « cloud name », la clé API et le secret dans `.env`.
3. Ne jamais publier le secret ni l'envoyer sur GitHub.

Les photos sont rangées dans le dossier `meches-en-folie`.

## Tester sans argent

Avec `PAYMENT_MODE="demo"` et `APP_URL="http://localhost:3000"`, le paiement est simulé.

## Passer au vrai paiement

1. Ouvrir un compte marchand CinetPay, récupérer la clé API et le mot de passe API.
2. Mettre `PAYMENT_MODE="cinetpay"`, `CINETPAY_API_KEY`, `CINETPAY_API_PASSWORD`.
3. `APP_URL` doit être une adresse publique en https (CinetPay doit pouvoir l'appeler).
4. Tester d'abord avec une clé `sk_test_`, puis passer à la clé `sk_live_`.

## Mise en ligne

Sur un serveur (VPS) : `npm run build`, `npm run db:deploy`, `npm start`, derrière un proxy https.
Les photos sont sur Cloudinary : rien à sauvegarder sur le serveur.

## Pas encore inclus

- Envoi du lien de suivi par SMS ou WhatsApp (le lien est dans « Compte »)
- Mot de passe oublié
- Paiement à la livraison
