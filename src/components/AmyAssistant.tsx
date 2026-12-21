"use client";

import { useState } from "react";
import type { ChangeEvent } from "react";
import Link from "next/link";

import {
  Camera,
  Upload,
  Sparkles,
  ScanFace,
  WandSparkles,
  LoaderCircle,
  Trash2,
  ArrowRight,
  ShoppingBag,
  ImageOff,
  Check,
} from "lucide-react";

type Recommendation = {
  id: string;
  name: string;
  category: string;
  imageUrl: string | null;
  price: number;
  reason: string;
  style: string;
};

type Analysis = {
  advice: string;
  recommendations: Recommendation[];
};

type Simulation = {
  id: string;
  name: string;
  image: string;
};

const STYLES = [
  "Naturel",
  "Glamour",
  "Professionnel",
  "Audacieux",
];

const TEXTURES = [
  "Toutes",
  "Lisse",
  "Ondulée",
  "Bouclée",
  "Crépus",
];

const MAX_FILE_SIZE = 2 * 1024 * 1024;

const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

function formatPrice(price: number) {
  return `${price.toLocaleString("fr-FR")} FCFA`;
}

async function preparePhoto(file: File): Promise<string> {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new Error("Choisissez une image JPG, PNG ou WEBP.");
  }

  if (file.size > 15 * 1024 * 1024) {
    throw new Error("Votre photo est trop volumineuse.");
  }

  const bitmap = await createImageBitmap(file);

  try {
    const ratio = Math.min(
      1,
      1200 / Math.max(bitmap.width, bitmap.height)
    );

    const canvas = document.createElement("canvas");

    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Impossible de préparer la photo.");
    }

    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.drawImage(
      bitmap,
      0,
      0,
      canvas.width,
      canvas.height
    );

    const result = canvas.toDataURL("image/jpeg", 0.85);

    if (result.length * 0.75 > MAX_FILE_SIZE) {
      throw new Error("Choisissez une photo moins volumineuse.");
    }

    return result;
  } finally {
    bitmap.close();
  }
}

export function AmyAssistant() {
  const [photo, setPhoto] = useState("");
  const [style, setStyle] = useState("Naturel");
  const [texture, setTexture] = useState("Toutes");
  const [budget, setBudget] = useState("");
  const [consent, setConsent] = useState(false);

  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [simulations, setSimulations] = useState<Simulation[]>([]);

  const [loading, setLoading] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [trying, setTrying] = useState<string | null>(null);
  const [error, setError] = useState("");

  const busy = loading || preparing || trying !== null;

  async function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setPreparing(true);
    setAnalysis(null);
    setSimulations([]);
    setPhoto("");

    try {
      setPhoto(await preparePhoto(file));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de lire cette photo."
      );
    } finally {
      setPreparing(false);
      event.target.value = "";
    }
  }

  function resetPhoto() {
    setPhoto("");
    setAnalysis(null);
    setSimulations([]);
    setConsent(false);
    setError("");
  }

  async function analysePhoto() {
    if (!photo || !consent || busy) return;

    setLoading(true);
    setError("");
    setAnalysis(null);
    setSimulations([]);

    try {
      const response = await fetch("/api/amy/analyse", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          photo,
          style,
          texture,
          budget: budget ? Number(budget) : null,
          consent,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Analyse impossible.");
      }

      setAnalysis(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Amy est temporairement indisponible."
      );
    } finally {
      setLoading(false);
    }
  }

  async function tryHairstyle(product: Recommendation) {
    if (!photo || !consent || busy) return;

    if (simulations.some((item) => item.id === product.id)) {
      return;
    }

    setTrying(product.id);
    setError("");

    try {
      const response = await fetch("/api/amy/essayage", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          photo,
          productId: product.id,
          consent,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Essayage impossible.");
      }

      setSimulations((previous) => [
        ...previous,
        {
          id: product.id,
          name: product.name,
          image: data.image,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de générer cet essayage."
      );
    } finally {
      setTrying(null);
    }
  }

  return (
    <section className="flex flex-col gap-8">

      {/* FORMULAIRE */}
      <div className="grid grid-cols-1! gap-8 rounded-3xl border border-[#d5dfd9] bg-white p-6 md:p-10 lg:grid-cols-2!">

        {/* PHOTO */}
        <div className="flex min-w-0 flex-col gap-5">

          <h2 className="text-2xl!">
            01. Votre photo
          </h2>

          {photo ? (
            <div className="relative overflow-hidden rounded-2xl bg-[#e3ece7]">

              <img
                src={photo}
                alt="Votre photo originale"
                className="aspect-[3/4] w-full object-contain"
              />

              <button
                type="button"
                disabled={busy}
                onClick={resetPhoto}
                aria-label="Supprimer la photo"
                className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-full bg-white text-brand shadow-md disabled:opacity-50"
              >
                <Trash2 size={20} />
              </button>

            </div>
          ) : (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-5 rounded-2xl border-2 border-dashed border-gold bg-[#f6f8f6] p-6 text-center">

              <div className="flex size-20 items-center justify-center rounded-full bg-[#e3ece7]">
                {preparing ? (
                  <LoaderCircle
                    size={36}
                    className="animate-spin text-brand"
                  />
                ) : (
                  <Camera size={36} className="text-brand" />
                )}
              </div>

              <strong className="text-lg text-brand">
                Importez votre selfie
              </strong>

              <p className="muted max-w-xs">
                Utilisez une photo de face, bien éclairée,
                sans filtre et avec le visage dégagé.
              </p>

              <label className="btn cursor-pointer">
                <Upload size={18} />
                Choisir une photo

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhoto}
                  disabled={busy}
                  className="sr-only"
                />
              </label>

              <label className="btn light cursor-pointer">
                <Camera size={18} />
                Prendre une photo

                <input
                  type="file"
                  accept="image/*"
                  capture="user"
                  onChange={handlePhoto}
                  disabled={busy}
                  className="sr-only"
                />
              </label>

              <span className="muted">
                JPG, PNG ou WEBP
              </span>

            </div>
          )}

        </div>

        {/* PRÉFÉRENCES */}
        <div className="flex flex-col gap-6">

          <h2 className="text-2xl!">
            02. Parlons de votre style
          </h2>

          <div className="flex flex-col gap-3">

            <strong className="text-sm text-brand">
              Quel look recherchez-vous ?
            </strong>

            <div className="flex flex-wrap gap-2">

              {STYLES.map((item) => (
                <button
                  key={item}
                  type="button"
                  disabled={busy}
                  aria-pressed={style === item}
                  onClick={() => setStyle(item)}
                  className={`rounded-full border px-4 py-3 text-sm font-semibold transition-all ${
                    style === item
                      ? "border-brand bg-brand text-white"
                      : "border-[#d5dfd9] bg-white text-brand hover:border-gold"
                  }`}
                >
                  {item}
                </button>
              ))}

            </div>

          </div>

          <div className="flex flex-col gap-3">

            <strong className="text-sm text-brand">
              Votre texture préférée
            </strong>

            <div className="flex flex-wrap gap-2">

              {TEXTURES.map((item) => (
                <button
                  key={item}
                  type="button"
                  disabled={busy}
                  aria-pressed={texture === item}
                  onClick={() => setTexture(item)}
                  className={`rounded-full border px-4 py-3 text-sm font-semibold transition-all ${
                    texture === item
                      ? "border-brand bg-brand text-white"
                      : "border-[#d5dfd9] bg-white text-brand hover:border-gold"
                  }`}
                >
                  {item}
                </button>
              ))}

            </div>

          </div>

          <label>
            Votre budget maximum

            <select
              value={budget}
              disabled={busy}
              onChange={(event) => setBudget(event.target.value)}
            >
              <option value="">Pas de préférence</option>
              <option value="25000">25 000 FCFA</option>
              <option value="50000">50 000 FCFA</option>
              <option value="100000">100 000 FCFA</option>
              <option value="150000">150 000 FCFA</option>
              <option value="250000">250 000 FCFA</option>
            </select>

          </label>

          <label className="check items-start!">

            <input
              type="checkbox"
              checked={consent}
              disabled={busy}
              onChange={(event) => setConsent(event.target.checked)}
            />

            <span className="text-xs leading-relaxed text-[#52615a]">
              Je confirme être majeure, avoir le droit
              d&apos;utiliser cette photo et j&apos;accepte
              sa transmission au prestataire IA pour obtenir
              des conseils et des simulations de coiffures.
            </span>

          </label>

          <button
            type="button"
            className="btn full"
            disabled={!photo || !consent || busy}
            onClick={analysePhoto}
          >
            {loading ? (
              <>
                <LoaderCircle size={20} className="animate-spin" />
                Amy analyse votre style...
              </>
            ) : (
              <>
                <Sparkles size={20} />
                Découvrir mon look avec Amy
              </>
            )}
          </button>

        </div>

      </div>

      {/* ERREURS */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* CONSEILS AMY */}
      {analysis && (
        <div
          aria-live="polite"
          className="flex flex-col gap-5 rounded-3xl bg-brand p-6 text-white md:p-10"
        >

          <div className="flex items-center gap-3">

            <div className="flex size-14 items-center justify-center rounded-full border border-gold bg-white/10">
              <ScanFace size={28} className="text-gold" />
            </div>

            <div>
              <strong className="text-gold">
                Amy
              </strong>

              <p className="text-xs text-white/70">
                Votre conseillère beauté
              </p>
            </div>

          </div>

          <h2 className="text-white!">
            Mes conseils pour vous
          </h2>

          <p className="whitespace-pre-line leading-relaxed text-white/85">
            {analysis.advice}
          </p>

        </div>
      )}

      {/* RECOMMANDATIONS */}
      {analysis && (
        <div className="flex flex-col gap-6">

          <h2>Ma sélection pour vous</h2>

          {analysis.recommendations.length === 0 && (
            <p className="muted">
              Aucun produit disponible ne correspond
              actuellement à votre sélection.
              Essayez de modifier votre budget.
            </p>
          )}

          <div className="grid grid-cols-1! gap-5 md:grid-cols-3!">

            {analysis.recommendations.map((product) => {
              const alreadyTried = simulations.some(
                (item) => item.id === product.id
              );

              return (
                <article
                  key={product.id}
                  className="flex flex-col gap-4 overflow-hidden rounded-2xl border border-[#d5dfd9] bg-white p-4"
                >

                  <div className="aspect-[3/4] overflow-hidden rounded-xl bg-[#e3ece7]">

                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <ImageOff size={36} className="text-brand" />
                      </div>
                    )}

                  </div>

                  <span className="badge">
                    {product.category}
                  </span>

                  <h3>{product.name}</h3>

                  <strong className="text-lg text-brand">
                    Dès {formatPrice(product.price)}
                  </strong>

                  <p className="muted">
                    {product.reason}
                  </p>

                  <button
                    type="button"
                    disabled={busy || alreadyTried || !consent}
                    onClick={() => tryHairstyle(product)}
                    className="btn gold full mt-auto"
                  >
                    {trying === product.id ? (
                      <>
                        <LoaderCircle size={18} className="animate-spin" />
                        Essayage en cours...
                      </>
                    ) : alreadyTried ? (
                      <>
                        <Check size={18} />
                        Essayage réalisé
                      </>
                    ) : (
                      <>
                        <WandSparkles size={18} />
                        Essayer cette coiffure
                      </>
                    )}
                  </button>

                  <Link
                    href={`/produit/${product.id}`}
                    className="btn light full"
                  >
                    <ShoppingBag size={18} />
                    Voir le produit
                  </Link>

                </article>
              );
            })}

          </div>
        </div>
      )}

      {/* COMPARAISON */}
      {simulations.length > 0 && (
        <section className="flex flex-col gap-6">

          <div>
            <h2>Comparez vos looks</h2>

            <p className="muted">
              Votre photo originale et vos différents
              essayages virtuels.
            </p>
          </div>

          <div className="grid grid-cols-1! gap-5 sm:grid-cols-2! lg:grid-cols-4!">

            <div className="flex flex-col gap-3 rounded-2xl border border-[#d5dfd9] bg-white p-3">

              <img
                src={photo}
                alt="Photo originale"
                className="aspect-[3/4] w-full rounded-xl bg-[#e3ece7] object-contain"
              />

              <strong className="text-center text-brand">
                Photo originale
              </strong>

            </div>

            {simulations.map((simulation) => (
              <div
                key={simulation.id}
                className="flex flex-col gap-3 rounded-2xl border border-gold bg-white p-3"
              >

                <img
                  src={simulation.image}
                  alt={`Simulation IA : ${simulation.name}`}
                  className="aspect-[3/4] w-full rounded-xl bg-[#e3ece7] object-contain"
                />

                <strong className="text-center text-brand">
                  {simulation.name}
                </strong>

                <span className="muted text-center">
                  Simulation générée par IA
                </span>

                <Link
                  href={`/produit/${simulation.id}`}
                  className="btn light full"
                >
                  Découvrir
                  <ArrowRight size={16} />
                </Link>

              </div>
            ))}

          </div>

          <p className="muted">
            Les simulations sont des inspirations.
            Le rendu réel peut varier selon la pose,
            la texture et la longueur du produit.
          </p>

        </section>
      )}

    </section>
  );
}