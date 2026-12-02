"use client";

// "Ce site, en direct": real data about this page. Build values come from Vercel's system
// environment variables (read on the server, passed as props); the weight and the time in
// Geneva are measured in the browser.
import { useEffect, useState } from "react";

type Props = {
  sha: string | null;
  message: string | null;
  branch: string | null;
  builtAt: string;
  region: string;
  repoUrl: string;
};

const timeInGeneva = () =>
  new Intl.DateTimeFormat("fr-CH", {
    timeZone: "Europe/Zurich",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());

/** Bytes transferred for this page: the document plus every resource loaded so far. */
function pageWeight(): number | null {
  if (typeof performance === "undefined" || !performance.getEntriesByType) return null;
  const entries = [
    ...performance.getEntriesByType("navigation"),
    ...performance.getEntriesByType("resource"),
  ] as PerformanceResourceTiming[];
  const total = entries.reduce((sum, entry) => sum + (entry.transferSize || 0), 0);
  return total > 0 ? total : null;
}

const kilobytes = (bytes: number) =>
  `${new Intl.NumberFormat("fr-CH", { maximumFractionDigits: 0 }).format(bytes / 1024)} Ko`;

export default function Ledger({ sha, message, branch, builtAt, region, repoUrl }: Props) {
  const [time, setTime] = useState<string | null>(null);
  const [weight, setWeight] = useState<number | null>(null);

  useEffect(() => {
    setTime(timeInGeneva());
    const clock = window.setInterval(() => setTime(timeInGeneva()), 15_000);
    // Measured once the page has finished loading (images included).
    const measure = () => setWeight(pageWeight());
    if (document.readyState === "complete") measure();
    else window.addEventListener("load", measure, { once: true });
    return () => {
      window.clearInterval(clock);
      window.removeEventListener("load", measure);
    };
  }, []);

  const short = sha ? sha.slice(0, 7) : null;

  return (
    <dl className="ledger">
      <div>
        <dt>Dernière modification</dt>
        <dd>
          {short ? (
            <>
              <a className="value" href={`${repoUrl}/commit/${sha}`}>
                {short}
              </a>
              {message ? <span className="ledger-message">{message}</span> : null}
            </>
          ) : (
            <span className="value">version locale</span>
          )}
        </dd>
      </div>
      <div>
        <dt>Mis en ligne le</dt>
        <dd>
          <span className="value">{builtAt}</span>
          {branch ? <span className="ledger-message">depuis la branche {branch}</span> : null}
        </dd>
      </div>
      <div>
        <dt>Serveur</dt>
        <dd>
          <span className="value">{region}</span>
          <span className="ledger-message">Vercel, Francfort</span>
        </dd>
      </div>
      <div>
        <dt>Poids de cette page</dt>
        <dd>
          <span className="value">{weight ? kilobytes(weight) : "mesure en cours"}</span>
          <span className="ledger-message">mesuré par votre navigateur</span>
        </dd>
      </div>
      <div>
        <dt>Heure à Genève</dt>
        <dd>
          <span className="value">{time ?? "…"}</span>
        </dd>
      </div>
      <div>
        <dt>Code source</dt>
        <dd>
          <a className="value" href={repoUrl}>
            github.com/viktra-web/portfolio
          </a>
        </dd>
      </div>
    </dl>
  );
}
