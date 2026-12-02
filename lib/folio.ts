// Content of the developer portfolio (adeldjahnit.com), French at / and English at /en.
// Rule: facts only, nothing invented. Sources: the previous portfolio texts (FR and EN), the CV
// (public/cv-Adel-Djahnit.pdf), lib/v4.ts.
import { BONEE_SHOTS, KUNAGI_QUOTE, type ProductImage } from "@/lib/product";
import {
  KUNAGI_APP_STORE,
  KUNAGI_GOOGLE_PLAY,
  ORNELAY_SHOT,
  ORNELAY_URL,
  VIKTRA_SHOT,
} from "@/lib/v4";

export type Locale = "fr" | "en";

export const CONTACT = {
  email: "adel.djahnit.pro@gmail.com",
  phone: "+33 6 52 33 87 13",
  phoneHref: "tel:+33652338713",
  linkedin: "https://www.linkedin.com/in/adel-djahnit-a8a677199/",
  cv: "/cv-Adel-Djahnit.pdf",
};

export const REPO_URL = "https://github.com/viktra-web/portfolio";

const BONEE_APP_STORE = "https://apps.apple.com/fr/app/bonee-budget-%C3%A9pargne/id6762883127";
const KUNAGI_LETTER = "/recommendation-letter.pdf";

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
  /** Shown under the name: "Exemple fictif.", "Projet interne, non public." */
  note?: string;
  images: ProductImage[];
};

type Dated = { when: string; what: string; where: string; doc?: { href: string; label: string } | null };

export type Folio = {
  meta: { title: string; description: string; ogAlt: string; locale: string };
  ui: {
    hero: {
      skip: string;
      objectsLabel: string;
      objects: { id: string; thing: string; project: string }[];
    };
    skip: string;
    introLabel: string;
    nav: { projects: string; path: string; contact: string; cv: string; otherLang: string };
    otherLangLabel: string;
    projects: string;
    sideProjects: string;
    path: string;
    education: string;
    skills: string;
    skillsTech: string;
    skillsWhere: string;
    contact: string;
    quoteSource: string;
    backstage: {
      title: string;
      text: string;
      lastChange: string;
      local: string;
      online: string;
      fromBranch: string;
      server: string;
      serverPlace: string;
      weight: string;
      weightPending: string;
      weightBy: string;
      time: string;
      source: string;
    };
  };
  profile: {
    name: string;
    title: string;
    portraitAlt: string;
    lead: string[];
    facts: { label: string; value: string }[];
  };
  projects: Project[];
  quoteAuthor: string;
  sideProjects: { name: string; text: string; href: string }[];
  timeline: Dated[];
  education: Dated[];
  skills: { tech: string; where: string }[];
};

const fr: Folio = {
  meta: {
    title: "Adel Djahnit, développeur fullstack React et .NET | Genève",
    description:
      "Développeur fullstack (React, .NET, Azure) à Divonne-les-Bains, à 20 minutes de Genève, permis G frontalier. Projets : FIBA, Bonee, Viktra, Kunagi.",
    ogAlt: "Adel Djahnit, développeur fullstack (React, .NET, Azure), près de Genève",
    locale: "fr_FR",
  },
  ui: {
    hero: {
      skip: "Passer l'intro",
      objectsLabel: "Les objets du bureau, et le projet que chacun représente",
      objects: [
        { id: "viktra", thing: "L'ordinateur", project: "Viktra" },
        { id: "bonee", thing: "Le téléphone", project: "Bonee" },
        { id: "fiba", thing: "Le ballon", project: "FIBA" },
        { id: "profil", thing: "Le cadre", project: "moi, au lac d'Oeschinen" },
      ],
    },
    skip: "Aller aux projets",
    introLabel: "En bref",
    nav: { projects: "Projets", path: "Parcours", contact: "Contact", cv: "CV en PDF", otherLang: "English" },
    otherLangLabel: "Read this page in English",
    projects: "Projets",
    sideProjects: "Projets d'études",
    path: "Parcours",
    education: "Formation",
    skills: "Où j'ai utilisé quoi",
    skillsTech: "Technologies",
    skillsWhere: "Projets",
    contact: "Contact",
    quoteSource: "dans sa lettre de recommandation.",
    backstage: {
      title: "Ce site, en direct",
      text: "Les données réelles de cette page : la dernière modification de son code, sa mise en ligne, et ce que votre navigateur mesure en l'ouvrant.",
      lastChange: "Dernière modification",
      local: "version locale",
      online: "Mis en ligne le",
      fromBranch: "depuis la branche",
      server: "Serveur",
      serverPlace: "Vercel, Francfort",
      weight: "Poids de cette page",
      weightPending: "mesure en cours",
      weightBy: "mesuré par votre navigateur",
      time: "Heure à Genève",
      source: "Code source",
    },
  },
  profile: {
    name: "Adel Djahnit",
    title: "développeur fullstack React et .NET",
    portraitAlt: "Adel Djahnit, assis sur un rocher au bord d'une rivière, en t-shirt noir.",
    lead: [
      "Six mois de stage à la FIBA, à Mies, sur une application métier en React et ASP.NET Core, sur Azure.",
      "Avant, deux ans d'alternance chez Kunagi sur une application mobile en production.",
      "Et Bonee, une application de budget que j'ai développée, publiée sur l'App Store et Google Play.",
    ],
    facts: [
      { label: "Lieu", value: "Divonne-les-Bains, à 20 minutes de Genève" },
      { label: "Permis", value: "Permis G frontalier" },
      { label: "Disponibilité", value: "Immédiatement" },
      { label: "Langues", value: "Français, anglais B2, espagnol A2" },
    ],
  },
  projects: [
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
      links: [{ href: BONEE_APP_STORE, label: "Bonee sur l'App Store" }],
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
      built: "Une vingtaine de pages, un calcul des frais de notaire et une demande de rendez-vous.",
      result: "En ligne, en démonstration.",
      stack: ["Next.js", "React", "TypeScript", "CSS", "Playwright", "axe-core", "Lighthouse"],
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
        { href: KUNAGI_LETTER, label: "Lettre de recommandation" },
      ],
      images: [],
    },
  ],
  quoteAuthor: "Hélène Cayla, fondatrice de Kunagi",
  sideProjects: [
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
  ],
  timeline: [
    { when: "Juin à nov. 2026", what: "Développeur fullstack, stage", where: "FIBA, Mies" },
    { when: "Juil. 2023 à oct. 2025", what: "Développeur fullstack, alternance", where: "Kunagi" },
    {
      when: "Mai à sept. 2022",
      what: "Développeur web",
      where: "OsUp : prototype de rapprochement bancaire en Vue.js, site vitrine sur Wix",
    },
    { when: "Mars à juin 2021", what: "Développeur web", where: "JSL Judo : site associatif en Symfony" },
  ],
  education: [
    {
      when: "2023 à 2025",
      what: "Mastère Expert Développement Web (bac +5)",
      where: "YNOV, Bordeaux",
      doc: { href: "/diploma.pdf", label: "Attestation de réussite" },
    },
    {
      when: "2021 à 2022",
      what: "Licence Métiers du Numérique",
      where: "UT de Bayonne et du Pays Basque, Anglet",
      doc: null,
    },
  ],
  skills: [
    { tech: "React, Next.js", where: "FIBA, Viktra, ce portfolio" },
    { tech: "C#, ASP.NET Core", where: "FIBA" },
    { tech: "Azure SQL, Azure DevOps", where: "FIBA" },
    { tech: "React Native, Expo, Laravel", where: "Kunagi" },
    { tech: "Flutter, Dart, RevenueCat", where: "Bonee" },
    { tech: "Vue.js", where: "OsUp" },
    { tech: "Symfony", where: "JSL Judo" },
    { tech: "Node.js, Terraform, Docker, Git", where: "Formation et projets d'études" },
  ],
};

const en: Folio = {
  meta: {
    title: "Adel Djahnit, fullstack developer, React and .NET | Geneva",
    description:
      "Fullstack developer (React, .NET, Azure) based in Divonne-les-Bains, 20 minutes from Geneva, with a G cross-border permit. Projects: FIBA, Bonee, Viktra, Kunagi.",
    ogAlt: "Adel Djahnit, fullstack developer (React, .NET, Azure), near Geneva",
    locale: "en_GB",
  },
  ui: {
    hero: {
      skip: "Skip the intro",
      objectsLabel: "The objects on the desk, and the project each one stands for",
      objects: [
        { id: "viktra", thing: "The laptop", project: "Viktra" },
        { id: "bonee", thing: "The phone", project: "Bonee" },
        { id: "fiba", thing: "The ball", project: "FIBA" },
        { id: "profil", thing: "The frame", project: "me, at Lake Oeschinen" },
      ],
    },
    skip: "Skip to projects",
    introLabel: "In short",
    nav: { projects: "Projects", path: "Experience", contact: "Contact", cv: "CV (PDF, French)", otherLang: "Français" },
    otherLangLabel: "Lire cette page en français",
    projects: "Projects",
    sideProjects: "Student projects",
    path: "Experience",
    education: "Education",
    skills: "What I used where",
    skillsTech: "Technologies",
    skillsWhere: "Projects",
    contact: "Contact",
    quoteSource: "in her recommendation letter, translated from French.",
    backstage: {
      title: "This site, live",
      text: "Real data about this page: the last change to its code, when it went online, and what your browser measures as it opens it.",
      lastChange: "Last change",
      local: "local version",
      online: "Online since",
      fromBranch: "from the branch",
      server: "Server",
      serverPlace: "Vercel, Frankfurt",
      weight: "Size of this page",
      weightPending: "measuring",
      weightBy: "measured by your browser",
      time: "Time in Geneva",
      source: "Source code",
    },
  },
  profile: {
    name: "Adel Djahnit",
    title: "fullstack developer, React and .NET",
    portraitAlt: "Adel Djahnit, sitting on a rock by a river, in a black T-shirt.",
    lead: [
      "Six months as an intern at FIBA in Mies, on a business application built with React and ASP.NET Core on Azure.",
      "Before that, two years as a work-study developer at Kunagi, on a mobile app in production.",
      "And Bonee, a budgeting app I built, published on the App Store and Google Play.",
    ],
    facts: [
      { label: "Location", value: "Divonne-les-Bains, 20 minutes from Geneva" },
      { label: "Permit", value: "G cross-border permit" },
      { label: "Availability", value: "Immediately" },
      { label: "Languages", value: "French (native), English B2, Spanish A2" },
    ],
  },
  projects: [
    {
      id: "fiba",
      name: "FIBA",
      when: "June to November 2026",
      role: "Fullstack developer, internship",
      problem:
        "An organisation that wanted access to the federation's data API had to fill in a paper form, then go through several exchanges with staff before getting access.",
      built:
        "I built the subscription form that replaces this process: the organisation enters its details, staff approve the request, and access is then created automatically. C# and ASP.NET Core on the server, Next.js and React for the interface, on the federation's Azure infrastructure.",
      result: "The form is live and replaces the paper process.",
      stack: ["C#", "ASP.NET Core", "Next.js", "React", "Azure SQL", "Azure DevOps"],
      links: [],
      note: "Internal project, not public.",
      images: [],
    },
    {
      id: "bonee",
      name: "Bonee",
      when: "Since 2025",
      role: "Mobile developer, personal project",
      problem:
        "A budgeting and savings app. I made the mockups with Melvil Cherruau, who approved them, then built the whole app.",
      built:
        "In Flutter and Dart, which I learned for this project: data storage, validation logic and in-app payments with RevenueCat.",
      result: "Published on the App Store and Google Play.",
      stack: ["Flutter", "Dart", "RevenueCat", "iOS", "Android"],
      links: [{ href: BONEE_APP_STORE, label: "Bonee on the App Store" }],
      images: BONEE_SHOTS,
    },
    {
      id: "viktra",
      name: "Viktra",
      when: "2026",
      role: "Design and development",
      problem: "The website of my web agency, designed and built by me.",
      built:
        "Next.js on Vercel. One project serves two domains: a middleware shows the agency site on viktra.fr and keeps this portfolio on adeldjahnit.com. Eleven pages, a contact form as a Server Action sending through Resend, structured data on every page, and a 3D laptop animated on scroll, for large screens only.",
      result: "Online since 2 December 2026.",
      stack: ["Next.js", "React", "TypeScript", "Vercel", "Resend", "GSAP"],
      links: [{ href: "https://www.viktra.fr", label: "www.viktra.fr (French)" }],
      images: [VIKTRA_SHOT],
    },
    {
      id: "ornelay",
      name: "Office notarial d'Ornelay",
      when: "November 2026",
      role: "Design and development",
      problem: "The full website of an imaginary notary's office in the Pays de Gex, built as a case study.",
      built: "About twenty pages, a notary fee calculator and an appointment request form.",
      result: "Online, as a demo.",
      stack: ["Next.js", "React", "TypeScript", "CSS", "Playwright", "axe-core", "Lighthouse"],
      links: [{ href: ORNELAY_URL, label: "See the demo site (French)" }],
      note: "Fictional example.",
      images: [ORNELAY_SHOT],
    },
    {
      id: "kunagi",
      name: "Kunagi",
      when: "July 2023 to October 2025",
      role: "Fullstack developer, work-study",
      problem:
        "The mobile app was already in production when I joined, in React Native and Expo with a Laravel backend. I was often the only developer on the project.",
      built:
        "For two years, new features and fixes. I handled the renewal of the iOS certificates on my own, and I diagnosed and contained an incident in the notification queue that was about to send thousands of messages at once.",
      result:
        "A real sense of service and a constant will to meet the needs of users and of the team.",
      stack: ["React Native", "Expo", "Laravel", "REST API", "CI/CD"],
      links: [
        { href: KUNAGI_APP_STORE, label: "Kunagi on the App Store" },
        { href: KUNAGI_GOOGLE_PLAY, label: "Kunagi on Google Play" },
        { href: KUNAGI_LETTER, label: "Recommendation letter (French)" },
      ],
      images: [],
    },
  ],
  quoteAuthor: "Hélène Cayla, founder of Kunagi",
  sideProjects: [
    {
      name: "StriveMatch",
      text: "Master's project. A sports meetup app: session proposals geolocated by city, accepted with a swipe, then messaging between members.",
      href: "https://github.com/StriveMatch/strive",
    },
    {
      name: "Indep-com",
      text: "Student project. Someone posts a need, a gardener for example; freelancers browse the requests and reply.",
      href: "https://github.com/Indep-com/indep",
    },
  ],
  timeline: [
    { when: "June to Nov. 2026", what: "Fullstack developer, internship", where: "FIBA, Mies" },
    { when: "July 2023 to Oct. 2025", what: "Fullstack developer, work-study", where: "Kunagi" },
    {
      when: "May to Sept. 2022",
      what: "Web developer",
      where: "OsUp: bank reconciliation prototype in Vue.js, showcase site on Wix",
    },
    { when: "March to June 2021", what: "Web developer", where: "JSL Judo: club website in Symfony" },
  ],
  education: [
    {
      when: "2023 to 2025",
      what: "Mastère Expert Développement Web (master's level)",
      where: "YNOV, Bordeaux",
      doc: { href: "/diploma.pdf", label: "Certificate (French)" },
    },
    {
      when: "2021 to 2022",
      what: "Licence Métiers du Numérique (bachelor's level)",
      where: "UT de Bayonne et du Pays Basque, Anglet",
      doc: null,
    },
  ],
  skills: [
    { tech: "React, Next.js", where: "FIBA, Viktra, this portfolio" },
    { tech: "C#, ASP.NET Core", where: "FIBA" },
    { tech: "Azure SQL, Azure DevOps", where: "FIBA" },
    { tech: "React Native, Expo, Laravel", where: "Kunagi" },
    { tech: "Flutter, Dart, RevenueCat", where: "Bonee" },
    { tech: "Vue.js", where: "OsUp" },
    { tech: "Symfony", where: "JSL Judo" },
    { tech: "Node.js, Terraform, Docker, Git", where: "Studies and student projects" },
  ],
};

export const FOLIO: Record<Locale, Folio> = { fr, en };
