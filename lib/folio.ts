// Content of the developer portfolio (adeldjahnit.com, French). Rule: facts only, nothing
// invented. Values marked [à confirmer] stay visible on purpose until Adel gives them.
// Sources: the previous portfolio texts, the CV (public/cv-Adel-Djahnit.pdf), lib/v4.ts.
import { BONEE_SHOTS, KUNAGI_QUOTE, type ProductImage } from "@/lib/product";
import {
  KUNAGI_APP_STORE,
  KUNAGI_GOOGLE_PLAY,
  ORNELAY_SHOT,
  ORNELAY_URL,
  VIKTRA_SHOT,
} from "@/lib/v4";

export const PROFILE = {
  name: "Adel Djahnit",
  title: "Développeur fullstack React et .NET",
  lead: [
    "Six mois de stage à la FIBA, à Mies, sur une application métier en React et ASP.NET Core, sur Azure.",
    "Avant, deux ans d'alternance chez Kunagi sur une application mobile en production.",
    "Et Bonee, une application de budget que j'ai développée, publiée sur l'App Store et Google Play.",
  ],
  facts: [
    { label: "Lieu", value: "Divonne-les-Bains, à 20 minutes de Genève" },
    { label: "Permis", value: "Permis G frontalier" },
    { label: "Disponibilité", value: "[à confirmer]" },
    { label: "Langues", value: "Français, anglais B2, espagnol A2" },
  ],
};

export const CONTACT = {
  email: "adel.djahnit.pro@gmail.com",
  phone: "+33 6 52 33 87 13",
  phoneHref: "tel:+33652338713",
  linkedin: "https://www.linkedin.com/in/adel-djahnit-a8a677199/",
  cv: "/cv-Adel-Djahnit.pdf",
};

export type Project = {
  id: string;
  name: string;
  when: string;
  role: string;
  problem: string;
  built: string;
  result: string;
  stack: string[];
  links: { href: string; label: string }[];
  /** Shown next to the name: "Exemple fictif.", "Projet interne, non public." */
  note?: string;
  images: ProductImage[];
};

export const PROJECTS: Project[] = [
  {
    id: "fiba",
    name: "FIBA",
    when: "Juin à novembre 2026",
    role: "Développeur fullstack, stage",
    problem:
      "Une organisation qui voulait accéder à l'API de données de la fédération passait par un formulaire papier, puis par plusieurs échanges avec le staff avant d'obtenir ses accès.",
    built:
      "J'ai développé le formulaire de souscription qui remplace ce circuit : l'organisation renseigne ses informations, le staff valide la demande, puis les accès sont créés automatiquement. C# et ASP.NET Core côté serveur, Next.js et React côté interface, sur l'infrastructure Azure de la fédération.",
    result: "Le formulaire est opérationnel et remplace le circuit papier.",
    stack: ["C#", "ASP.NET Core", "Next.js", "React", "Azure SQL", "Azure DevOps"],
    links: [],
    note: "Projet interne, non public.",
    images: [],
  },
  {
    id: "bonee",
    name: "Bonee",
    when: "Depuis 2025",
    role: "Développeur mobile, projet personnel",
    problem:
      "Une application de budget et d'épargne. J'ai réalisé les maquettes avec Melvil Cherruau, qui les validait, puis développé toute l'application.",
    built:
      "En Flutter et Dart, que j'ai appris pour ce projet : stockage des données, logique de validation et paiements intégrés avec RevenueCat.",
    result: "Publiée sur l'App Store et Google Play.",
    stack: ["Flutter", "Dart", "RevenueCat", "iOS", "Android"],
    links: [
      {
        href: "https://apps.apple.com/fr/app/bonee-budget-%C3%A9pargne/id6762883127",
        label: "Bonee sur l'App Store",
      },
    ],
    images: BONEE_SHOTS,
  },
  {
    id: "viktra",
    name: "Viktra",
    when: "2026",
    role: "Conception et développement",
    problem: "Le site de mon agence web, conçu et développé par moi.",
    built:
      "Next.js sur Vercel. Un seul projet sert deux domaines : un middleware affiche le site de l'agence sur viktra.fr et garde ce portfolio sur adeldjahnit.com. Onze pages, un formulaire de contact en Server Action avec envoi par Resend, des données structurées par page, et un ordinateur en 3D animé au défilement, réservé aux grands écrans.",
    result: "En ligne depuis le 2 décembre 2026.",
    stack: ["Next.js", "React", "TypeScript", "Vercel", "Resend", "GSAP"],
    links: [{ href: "https://www.viktra.fr", label: "www.viktra.fr" }],
    images: [VIKTRA_SHOT],
  },
  {
    id: "ornelay",
    name: "Office notarial d'Ornelay",
    when: "Novembre 2026",
    role: "Conception et développement",
    problem:
      "Le site complet d'un office notarial imaginaire du Pays de Gex, réalisé comme étude de cas.",
    built:
      "Une vingtaine de pages, un calcul des frais de notaire et une demande de rendez-vous.",
    result: "En ligne, en démonstration.",
    stack: ["[à confirmer]"],
    links: [{ href: ORNELAY_URL, label: "Voir le site de démonstration" }],
    note: "Exemple fictif.",
    images: [ORNELAY_SHOT],
  },
  {
    id: "kunagi",
    name: "Kunagi",
    when: "Juillet 2023 à octobre 2025",
    role: "Développeur fullstack, alternance",
    problem:
      "L'application mobile était déjà en production à mon arrivée, en React Native et Expo avec un backend Laravel. J'ai souvent été le seul développeur sur le projet.",
    built:
      "Pendant deux ans, de nouvelles fonctionnalités et des corrections. J'ai géré seul le renouvellement des certificats iOS, et j'ai diagnostiqué puis contenu un incident sur la file de notifications, qui menaçait d'envoyer des milliers de messages d'un coup.",
    result: KUNAGI_QUOTE.text,
    stack: ["React Native", "Expo", "Laravel", "API REST", "CI/CD"],
    links: [
      { href: KUNAGI_APP_STORE, label: "Kunagi sur l'App Store" },
      { href: KUNAGI_GOOGLE_PLAY, label: "Kunagi sur Google Play" },
      { href: "/recommendation-letter.pdf", label: "Lettre de recommandation" },
    ],
    images: [],
  },
];

export const KUNAGI_QUOTE_AUTHOR = "Hélène Cayla, fondatrice de Kunagi";

export const SIDE_PROJECTS = [
  {
    name: "StriveMatch",
    text: "Projet de master. Une application de rencontre sportive : des propositions de séances géolocalisées par ville, qu'on accepte d'un geste, puis une messagerie entre membres.",
    href: "https://github.com/StriveMatch/strive",
  },
  {
    name: "Indep-com",
    text: "Projet d'études. Un particulier publie un besoin, par exemple un jardinier ; les indépendants consultent les demandes et y répondent.",
    href: "https://github.com/Indep-com/indep",
  },
];

/** A real sequence: dated, most recent first. */
export const TIMELINE = [
  { when: "Juin à nov. 2026", what: "Développeur fullstack, stage", where: "FIBA, Mies" },
  { when: "Juil. 2023 à oct. 2025", what: "Développeur fullstack, alternance", where: "Kunagi" },
  {
    when: "Mai à sept. 2022",
    what: "Développeur web",
    where: "OsUp : prototype de rapprochement bancaire en Vue.js, site vitrine sur Wix",
  },
  { when: "Mars à juin 2021", what: "Développeur web", where: "JSL Judo : site associatif en Symfony" },
];

export const EDUCATION = [
  {
    when: "2023 à 2025",
    what: "Mastère Expert Développement Web (bac +5)",
    where: "YNOV, Bordeaux",
    doc: { href: "/diploma.pdf", label: "Attestation de réussite" },
  },
  {
    when: "2021 à 2022",
    what: "Licence Métiers du Numérique",
    where: "IUT de Bayonne et du Pays Basque, Anglet",
    doc: null,
  },
];

/** Each technology points to where it was used. */
export const SKILLS = [
  { tech: "React, Next.js", where: "FIBA, Viktra, ce portfolio" },
  { tech: "C#, ASP.NET Core", where: "FIBA" },
  { tech: "Azure SQL, Azure DevOps", where: "FIBA" },
  { tech: "React Native, Expo, Laravel", where: "Kunagi" },
  { tech: "Flutter, Dart, RevenueCat", where: "Bonee" },
  { tech: "Vue.js", where: "OsUp" },
  { tech: "Symfony", where: "JSL Judo" },
  { tech: "Node.js, Terraform, Docker, Git", where: "Formation et projets d'études" },
];

export const REPO_URL = "https://github.com/viktra-web/portfolio";
