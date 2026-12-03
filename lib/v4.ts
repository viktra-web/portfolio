// Copy of the Viktra home (/services, v4 since 19/11/2026): plan in docs/research/09-decision-v4.md.
// Offers, steps, FAQ and the Kunagi quote stay in lib/services.ts and lib/product.ts:
// this file only holds what is new, plus the choice of what the home shows.
// Rule (Adel, 19/11/2026): the visitors are not developers, no technical jargon.
import { BONEE_SHOTS, KUNAGI_SHOTS, type ProductImage } from "@/lib/product";
import { serviceFaq, serviceSteps } from "@/lib/services";

export const v4Hero = {
  title: "Bonjour, je suis Adel, développeur web et mobile.",
  /** One sentence per line when there is room. */
  lead: ["Vous avez besoin d'un site ou d'une application ?", "Racontez-moi votre projet."],
  facts: [
    "Je vous réponds le jour même ou le lendemain.",
    "Je me déplace dans le Pays de Gex, à Nyon et à Genève.",
  ],
};

/** Under the laptop, one per screen. The second one is [à valider] by Adel (plan 09). */
export const v4Captions = {
  bonee: "Bonee, application que j'ai conçue et développée, sur l'App Store et Google Play.",
  viktra: "Ce site, Viktra, que j'ai développé.",
};

export const VIKTRA_SHOT: ProductImage = {
  src: "/viktra/viktra-site.jpg",
  webp: "/viktra/viktra-site.webp",
  width: 1200,
  height: 750,
  alt: "Accueil du site Viktra : « Bonjour, je suis Adel, développeur web et mobile. », bouton WhatsApp et ordinateur au logo Viktra.",
};

export const ORNELAY_SHOT: ProductImage = {
  src: "/viktra/ornelay-site.jpg",
  webp: "/viktra/ornelay-site.webp",
  width: 1200,
  height: 750,
  alt: "Accueil du site de démonstration de l'office notarial d'Ornelay : « Trois notaires à Ornelay, au pied du Jura », bouton Prendre rendez-vous et photo d'un champ enneigé.",
};

export const PORTFOLIO_SHOT: ProductImage = {
  src: "/viktra/portfolio-site.jpg",
  webp: "/viktra/portfolio-site.webp",
  width: 1200,
  height: 750,
  alt: "Accueil du portfolio adeldjahnit.com : un bureau en 3D dans la pénombre, éclairé par une lampe, avec un ordinateur, deux téléphones, un ballon et un cadre photo.",
};

export const ORNELAY_URL = "https://notaires-demo.vercel.app";

export { BONEE_SHOTS, KUNAGI_SHOTS };

export const BONEE_APP_STORE =
  "https://apps.apple.com/fr/app/bonee-budget-%C3%A9pargne/id6762883127";
/** [à demander] to Adel: the Google Play link. null = nothing shown. */
export const BONEE_GOOGLE_PLAY: string | null = null;

/** Given by Adel on 02/12/2026. */
export const KUNAGI_APP_STORE = "https://apps.apple.com/fr/app/kunagi/id1626866830";
export const KUNAGI_GOOGLE_PLAY = "https://play.google.com/store/apps/details?id=fr.homemeethome.app&hl=fr";
export const PORTFOLIO_URL = "https://www.adeldjahnit.com";

export const v4Work = {
  title: "Projets choisis",
  intro: "Je démarre mon activité : voici ce que j'ai déjà construit, et comment je travaille.",
  bonee: {
    name: "Bonee",
    text: "Application de budget : j'ai repris les maquettes et développé l'application de A à Z. Disponible sur iPhone et Android.",
  },
  viktra: {
    name: "Viktra",
    text: "Le site de mon agence, conçu et développé par moi.",
  },
  /** Fictional office built as a case study (26/11/2026): always labelled as an example. */
  ornelay: {
    name: "Office notarial d'Ornelay",
    type: "Exemple fictif.",
    text: "Le site complet d'un office notarial imaginaire du Pays de Gex : une vingtaine de pages, un calcul des frais de notaire et une demande de rendez-vous.",
    link: "Voir le site",
  },
  /** Store links: KUNAGI_APP_STORE and KUNAGI_GOOGLE_PLAY. */
  kunagi: {
    name: "Kunagi",
    type: "Application iPhone et Android.",
    text: "Deux ans d'alternance comme développeur : une application iPhone et Android, de l'écran jusqu'au serveur.",
  },
  portfolio: {
    name: "Mon portfolio",
    text: "Mon site de développeur, conçu et développé par moi : un bureau en 3D où chaque objet ouvre un projet.",
    link: "Voir adeldjahnit.com",
  },
  othersTitle: "Autres travaux",
  others: [
    {
      name: "Globalpronet",
      text: "Visibilité Google : réécriture des textes du site pour être mieux trouvé.",
    },
    {
      name: "JSL Judo",
      text: "Création du site internet du club, pas encore mis en ligne par le club.",
    },
  ],
};

export const v4OffersTitle = "Un site ou une application ? Parlons-en.";

/** Step 3 covers apps too: wording [à valider] by Adel (plan 09). */
export const v4Steps = serviceSteps.map((step, index) =>
  index === 2 ? { ...step, title: "Je crée votre site ou votre application" } : step
);

/** Four doubts, in this order: total cost, afterwards, delay, Switzerland. */
const FAQ_ORDER = [
  "Combien coûte un site au total ?",
  "Et ensuite, qu'est-ce que je paie chaque mois ou chaque année ?",
  "En combien de temps mon site est-il en ligne ?",
  "Vous travaillez avec des clients en Suisse ?",
];

export const v4Faq = FAQ_ORDER.map((question) => {
  const item = serviceFaq.find((entry) => entry.question === question);
  if (!item) throw new Error(`Question absente de lib/services.ts : ${question}`);
  return item;
});

export const v4Contact = {
  title: "Vous parlez à celui qui fait.",
  lead: "Je suis Adel Djahnit, développeur web à Divonne-les-Bains. Je vous réponds le jour même ou le lendemain.",
};

/** The only condition under which the laptop turns over on scroll (Adel, 19/11/2026). */
export const V4_MOTION_QUERY =
  "(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
