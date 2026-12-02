"use client";

// "Ce site, en direct": real data about this page. Build values come from Vercel's system
// environment variables (read on the server, passed as props); the weight and the time in
// Geneva are measured in the browser.
import { useEffect, useState } from "react";
import type { Folio, Locale } from "@/lib/folio";

type Props = {
  labels: Folio["ui"]["backstage"];
  locale: Locale;
  sha: string | null;
  message: string | null;
  branch: string | null;
  builtAt: string;
  region: string;
  repoUrl: string;
};

const intl = (locale: Locale) => (locale === "fr" ? "fr-CH" : "en-GB");

const timeInGeneva = (locale: Locale) =>
  new Intl.DateTimeFormat(intl(locale), {
    timeZone: "Europe/Zurich",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());

/** Bytes transferred for this page: the document plus every resource loaded so far. */
function pageWeight(): number | null {
  if (typeof performance === "undefined" || !performance.getEntriesByType)
    return null;
  const entries = [
    ...performance.getEntriesByType("navigation"),
    ...performance.getEntriesByType("resource"),
  ] as PerformanceResourceTiming[];
  const total = entries.reduce(
    (sum, entry) => sum + (entry.transferSize || 0),
    0,
  );
  return total > 0 ? total : null;
}

const kilobytes = (bytes: number, locale: Locale) =>
  `${new Intl.NumberFormat(intl(locale), { maximumFractionDigits: 0 }).format(bytes / 1024)} ${
    locale === "fr" ? "Ko" : "KB"
  }`;

export default function Ledger({
  labels,
  locale,
  sha,
  message,
  branch,
  builtAt,
  region,
  repoUrl,
}: Props) {
  const [time, setTime] = useState<string | null>(null);
  const [weight, setWeight] = useState<number | null>(null);

  useEffect(() => {
    setTime(timeInGeneva(locale));
    const clock = window.setInterval(
      () => setTime(timeInGeneva(locale)),
      15_000,
    );
    // Measured once the page has finished loading (images included).
    const measure = () => setWeight(pageWeight());
    if (document.readyState === "complete") measure();
    else window.addEventListener("load", measure, { once: true });
    return () => {
      window.clearInterval(clock);
      window.removeEventListener("load", measure);
    };
  }, [locale]);

  const short = sha ? sha.slice(0, 7) : null;

  return (
    <dl className="ledger">
      <div>
        <dt>{labels.lastChange}</dt>
        <dd>
          {short ? (
            <>
              <a className="value" href={`${repoUrl}/commit/${sha}`}>
                {short}
              </a>
              {message ? (
                <span className="ledger-message">{message}</span>
              ) : null}
            </>
          ) : (
            <span className="value">{labels.local}</span>
          )}
        </dd>
      </div>
      <div>
        <dt>{labels.online}</dt>
        <dd>
          <span className="value">{builtAt}</span>
          {branch ? (
            <span className="ledger-message">
              {labels.fromBranch} {branch}
            </span>
          ) : null}
        </dd>
      </div>
      <div>
        <dt>{labels.server}</dt>
        <dd>
          <span className="value">{region}</span>
          <span className="ledger-message">{labels.serverPlace}</span>
        </dd>
      </div>
      <div>
        <dt>{labels.weight}</dt>
        <dd>
          <span className="value">
            {weight ? kilobytes(weight, locale) : labels.weightPending}
          </span>
          <span className="ledger-message">{labels.weightBy}</span>
        </dd>
      </div>
      <div>
        <dt>{labels.time}</dt>
        <dd>
          <span className="value">{time ?? "…"}</span>
        </dd>
      </div>
      <div>
        <dt>{labels.source}</dt>
        <dd>
          <a className="value" href={repoUrl}>
            github.com/viktra-web/portfolio
          </a>
        </dd>
      </div>
    </dl>
  );
}
