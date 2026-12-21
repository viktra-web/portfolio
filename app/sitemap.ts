import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { PORTFOLIO_URL } from "@/components/viktra/seo/schema";
import { INDEXABLE, isViktraHost, mainNav, offerNav, url } from "@/lib/site";
import { PATHS, PROJECT_IDS, type Locale } from "@/lib/folio";

// One sitemap per domain. viktra.fr: the Viktra pages, once indexable (lib/site.ts
// INDEXABLE); /confidentialite stays out (noindex).
// adeldjahnit.com: every portfolio page, in French (/...) and English (/en/...).
export default function sitemap(): MetadataRoute.Sitemap {
  if (!isViktraHost(headers().get("host"))) {
    const pages = (locale: Locale) => [
      PATHS.home(locale),
      ...PROJECT_IDS.map((id) => PATHS.project(locale, id)),
      PATHS.path(locale),
      PATHS.contact(locale),
    ];
    return [...pages("fr"), ...pages("en")].map((path) => ({ url: `${PORTFOLIO_URL}${path}` }));
  }
  if (!INDEXABLE) return [];
  return [
    { url: url("/") },
    ...offerNav.map((item) => ({ url: url(`/${item.slug}`) })),
    ...mainNav.map((item) => ({ url: url(item.href) })),
    { url: url("/mentions-legales") },
  ];
}
