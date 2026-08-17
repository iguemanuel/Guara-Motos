// Marcas diacríticas combinantes (U+0300-U+036F) sobrando depois do normalize('NFD').
const COMBINING_MARKS = /[̀-ͯ]/g;

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function generateSlug(brand: string, model: string, year: number | null): string {
  const parts = [brand, model, year !== null ? String(year) : null].filter(
    (part): part is string => Boolean(part),
  );
  return slugify(parts.join(' '));
}

export async function ensureUniqueSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>,
): Promise<string> {
  let candidate = base;
  let suffix = 2;
  while (await exists(candidate)) {
    candidate = `${base}-${String(suffix)}`;
    suffix += 1;
  }
  return candidate;
}
