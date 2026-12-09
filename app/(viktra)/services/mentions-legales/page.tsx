import type { Metadata } from "next";
import PageIntro from "@/components/viktra/PageIntro";
import Shell from "@/components/viktra/Shell";
import { SERVICES_EMAIL, SERVICES_PHONE_DISPLAY } from "@/lib/services";
import { viktraMetadata } from "@/components/viktra/seo/metadata";

// Micro-enterprise registered on 09/12/2026 (formalité INPI J00308939362), activity from 01/01/2027.
export const metadata: Metadata = viktraMetadata({
  pagePath: "/mentions-legales",
  title: "Mentions légales | Viktra",
  description: "Éditeur et hébergeur du site Viktra.",
  noindex: true,
});

const rows: [string, string][] = [
  ["Éditeur", "Adel Djahnit, entrepreneur individuel (micro-entreprise), nom commercial Viktra"],
  ["SIREN", "133 967 299"],
  ["Adresse", "2 rue des Pins, 40110 Morcenx-la-Nouvelle, France"],
  ["TVA", "TVA non applicable, art. L. 223 et s. du CIBS"],
  ["Contact", `${SERVICES_EMAIL}, ${SERVICES_PHONE_DISPLAY}`],
  ["Directeur de la publication", "Adel Djahnit"],
  ["Hébergeur", "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis"],
];

export default function MentionsPage() {
  return (
    <Shell current="/mentions-legales">
      <PageIntro h1="Mentions légales" lead="Les informations sur l'éditeur et l'hébergeur de ce site." />
      <section className="v4-section">
        <div className="v4-wrap">
          <dl className="v4-coords">
            {rows.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </Shell>
  );
}
