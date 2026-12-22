/**
 * Mengubah teks bebas menjadi slug URL yang sesuai constraint database:
 * huruf kecil, angka, dan tanda hubung (^[a-z0-9]+(?:-[a-z0-9]+)*$).
 */
export function toSlug(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}
