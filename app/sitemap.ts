import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { PORTFOLIO_URL } from "@/components/viktra/seo/schema";
import { INDEXABLE, isViktraHost, mainNav, offerNav, url } from "@/lib/site";

// One sitemap per domain. viktra.fr: the Viktra pages, once indexable (lib/site.ts
// INDEXABLE); /confidentialite and /mentions-legales stay out (noindex).
// adeldjahnit.com: the portfolio, in French (/) and English (/en).
export default function sitemap(): MetadataRoute.Sitemap {
  if (!isViktraHost(headers().get("host")))
    return [{ url: `${PORTFOLIO_URL}/` }, { url: `${PORTFOLIO_URL}/en` }];
  if (!INDEXABLE) return [];
  return [
    { url: url("/") },
    ...offerNav.map((item) => ({ url: url(`/${item.slug}`) })),
    ...mainNav.map((item) => ({ url: url(item.href) })),
  ];
}
