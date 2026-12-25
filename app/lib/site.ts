/** Domaine montré aux créateurs et à leurs visiteurs : il doit toujours mener à l'app. */
export const SITE_HOST = process.env.NEXT_PUBLIC_SITE_HOST || 'orb-bio.vercel.app';
export const SITE_URL = `https://${SITE_HOST}`;

/** Adresse d'une page, sans `https://`. */
export const pageAddress = (slug: string) => (slug === 'home' ? SITE_HOST : `${SITE_HOST}/${slug}`);
