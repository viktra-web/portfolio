// The Viktra site is served at the root of www.viktra.fr (viktra.fr redirects there in Vercel). The pages still live in
// app/(viktra)/services/ : middleware.ts rewrites viktra.fr/x to /services/x and sends
// adeldjahnit.com/services/x to viktra.fr/x (301). Links are written without the prefix.
export const SITE_URL = "https://www.viktra.fr";
export const BASE = "";

/** Hosts that serve the Viktra site (preview.viktra.fr = test domain tied to a branch). */
export const VIKTRA_HOSTS = ["viktra.fr", "www.viktra.fr", "preview.viktra.fr"];
export const isViktraHost = (host: string | null) =>
  VIKTRA_HOSTS.includes((host ?? "").split(":")[0].toLowerCase());

/** Internal link: path("/tarifs") → "/tarifs", path("/") → "/" (BASE is empty on viktra.fr). */
export function path(p: string) {
  if (p === "/" || p === "") return BASE || "/";
  return `${BASE}${p}`;
}

export const url = (p: string) => `${SITE_URL}${path(p)}`;

export type OfferSlug = "site-vitrine" | "visibilite-google" | "suivi-maintenance" | "application";

/** Menu: the four offers, then the other pages. */
export const offerNav: { slug: OfferSlug; label: string }[] = [
  { slug: "site-vitrine", label: "Site vitrine" },
  { slug: "visibilite-google", label: "Visibilité Google" },
  { slug: "suivi-maintenance", label: "Suivi et maintenance" },
  { slug: "application", label: "Application" },
];

export const mainNav = [
  { href: "/tarifs", label: "Tarifs" },
  { href: "/realisations", label: "Réalisations" },
  { href: "/a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

/**
 * false until the legal notice is complete (SIRET, early December 2026): every Viktra page
 * is noindex and left out of the sitemap. Switch to true on the day of the move to viktra.fr.
 */
export const INDEXABLE = false;
