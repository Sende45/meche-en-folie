import { v2 as cloudinary } from "cloudinary";

const TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

function client() {
  const {
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
  } = process.env;

  if (
    !CLOUDINARY_CLOUD_NAME ||
    !CLOUDINARY_API_KEY ||
    !CLOUDINARY_API_SECRET
  ) {
    throw new Error(
      "Cloudinary n'est pas configuré (voir .env)"
    );
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });

  return cloudinary;
}

export async function saveImage(
  value: FormDataEntryValue | null
): Promise<string | null> {

  if (!(value instanceof File) || value.size === 0) {
    return null;
  }

  if (
    !TYPES.includes(value.type) ||
    value.size > 4 * 1024 * 1024
  ) {
    throw new Error(
      "Photo JPG, PNG ou WebP de 4 Mo maximum"
    );
  }

  const data =
    `data:${value.type};base64,` +
    Buffer.from(
      await value.arrayBuffer()
    ).toString("base64");

  const result = await client().uploader.upload(data, {
    folder: "meches-en-folie",
    resource_type: "image",
  });

  return result.secure_url.replace(
    "/upload/",
    "/upload/f_auto,q_auto,c_limit,w_1200/"
  );
}

// ENREGISTRER PLUSIEURS PHOTOS

export async function saveImages(
  values: FormDataEntryValue[]
): Promise<string[]> {

  const files = values.filter(
    (value): value is File =>
      value instanceof File && value.size > 0
  );

  for (const file of files) {
    if (
      !TYPES.includes(file.type) ||
      file.size > 4 * 1024 * 1024
    ) {
      throw new Error(
        "Chaque photo doit être au format JPG, PNG ou WebP et ne pas dépasser 4 Mo."
      );
    }
  }

  const urls: string[] = [];

  try {
    for (const file of files) {
      const url = await saveImage(file);

      if (url) {
        urls.push(url);
      }
    }

    return urls;

  } catch (error) {
    await Promise.all(urls.map(deleteImage));
    throw error;
  }
}

// SUPPRIMER UNE PHOTO

export async function deleteImage(
  url: string | null | undefined
) {
  const publicId = url?.match(
    /res\.cloudinary\.com\/.+\/v\d+\/(.+)\.\w+$/
  )?.[1];

  if (!publicId) return;

  try {
    await client().uploader.destroy(
      decodeURIComponent(publicId),
      { invalidate: true }
    );

  } catch (error) {
    console.error(
      "Cloudinary : suppression impossible",
      publicId,
      error
    );
  }
}