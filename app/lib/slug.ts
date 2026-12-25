const RESERVED_SLUGS = new Set(['home', 'about', 'legal', 'me']);

/** Forme d'un nom de compte dans une adresse. */
export function toSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

/** Adresse de page tirée d'un nom de compte, ou `null` si elle est vide ou réservée. */
export function slugify(name: string): string | null {
  const slug = toSlug(name);
  return slug && !RESERVED_SLUGS.has(slug) ? slug : null;
}
