import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { PORTFOLIO_URL } from "@/components/viktra/seo/schema";
import { SITE_URL, isViktraHost } from "@/lib/site";

// Served on both domains: each one points to its own sitemap.
// No disallow on the noindex pages: a blocked page hides its noindex from Google.
export default function robots(): MetadataRoute.Robots {
  const base = isViktraHost(headers().get("host")) ? SITE_URL : PORTFOLIO_URL;
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${base}/sitemap.xml`,
  };
}
