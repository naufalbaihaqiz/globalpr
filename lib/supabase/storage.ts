export const ITEM_IMAGES_BUCKET = "item-images";

/**
 * Menyusun URL publik untuk foto barang dari Supabase Storage bucket `item-images`.
 * Mengembalikan null jika imagePath kosong atau URL Supabase belum diatur.
 */
export function getItemImagePublicUrl(
  imagePath: string | null | undefined,
  supabaseUrl: string | undefined = process.env.NEXT_PUBLIC_SUPABASE_URL,
): string | null {
  if (!imagePath) {
    return null;
  }

  const trimmedPath = imagePath.trim().replace(/^\/+/, "");
  if (!trimmedPath) {
    return null;
  }

  if (
    trimmedPath.startsWith("https://") ||
    trimmedPath.startsWith("http://")
  ) {
    return trimmedPath;
  }

  if (!supabaseUrl) {
    return null;
  }

  const normalizedBaseUrl = supabaseUrl.replace(/\/+$/, "");
  const encodedPath = trimmedPath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  return `${normalizedBaseUrl}/storage/v1/object/public/${ITEM_IMAGES_BUCKET}/${encodedPath}`;
}
