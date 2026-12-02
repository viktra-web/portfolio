import { NextResponse, type NextRequest } from "next/server";
import { isViktraHost } from "@/lib/site";

// One Vercel project, two sites:
// - viktra.fr: /x is served by the pages of app/(viktra)/services/x (rewrite, URL unchanged).
// - adeldjahnit.com: the portfolio; its old /services pages move to www.viktra.fr (301).
const PORTFOLIO_HOSTS = ["adeldjahnit.com", "www.adeldjahnit.com"];

export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const { pathname, search } = req.nextUrl;
  const isServices = pathname === "/services" || pathname.startsWith("/services/");

  if (isViktraHost(host)) {
    const url = req.nextUrl.clone();
    // Old prefixed URL typed on viktra.fr: drop the prefix.
    if (isServices) {
      url.pathname = pathname.slice("/services".length) || "/";
      return NextResponse.redirect(url, 308);
    }
    url.pathname = pathname === "/" ? "/services" : `/services${pathname}`;
    return NextResponse.rewrite(url);
  }

  if (PORTFOLIO_HOSTS.includes(host) && isServices) {
    const rest = pathname.slice("/services".length) || "/";
    return NextResponse.redirect(`https://www.viktra.fr${rest}${search}`, 301);
  }

  return NextResponse.next();
}

export const config = {
  // Pages only: no Next internals, no API, no files (anything with a dot: images, robots, sitemap).
  matcher: ["/((?!_next/|api/|.*\\..*).*)"],
};
