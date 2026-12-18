// Content of the developer portfolio (adeldjahnit.com), French at / and English at /en.
// Rule: facts only, nothing invented. Sources: the previous portfolio texts (FR and EN), the CV
// (public/cv-Adel-Djahnit.pdf), lib/v4.ts.
import { BONEE_SHOTS, KUNAGI_QUOTE, KUNAGI_SHOTS, type ProductImage } from "@/lib/product";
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

/** Two screenshots of Kunagi from its App Store page (taken on 02/12/2026). */
const EN_ALT: Record<string, string> = {
  "/product/bonee-1.jpg":
    "Bonee, home screen: main goal, income, expenses and savings for the month.",
  "/product/bonee-2.jpg":
    "Bonee, My budget screen: June spending breakdown and list of transactions.",
  "/product/kunagi-1.jpg":
    "Kunagi on the App Store: \u201cOrganise events\u201d, the residence's event list.",
  "/product/kunagi-2.jpg":
    "Kunagi on the App Store: \u201cBook services\u201d, booking a room in the residence.",
  "/viktra/viktra-site.jpg":
    "Home page of the Viktra site: \u201cBonjour, je suis Adel, développeur web et mobile.\u201d and a laptop with the Viktra logo.",
  "/viktra/globalpronet-site.jpg":
    "Home page of the new Globalpronet site, in progress: “Spécialiste du nettoyage de fin de bail à Genève”, with booking and call buttons.",
  "/viktra/ornelay-site.jpg":
    "Home page of the Ornelay notary demo site: \u201cTrois notaires à Ornelay, au pied du Jura\u201d and a photo of a snowy field.",
};
const inEnglish = (images: ProductImage[]) =>
  images.map((image) => ({ ...image, alt: EN_ALT[image.src] ?? image.alt }));

const BONEE_APP_STORE =
  "https://apps.apple.com/fr/app/bonee-budget-%C3%A9pargne/id6762883127";
const KUNAGI_LETTER = "/recommendation-letter.pdf";

/** The Globalpronet site in progress (globalpronet-site.vercel.app, noindex), 07/12/2026. */
const GLOBALPRONET_SHOT: ProductImage = {
  src: "/viktra/globalpronet-site.jpg",
  webp: "/viktra/globalpronet-site.webp",
  width: 1200,
  height: 750,
  alt: "Accueil du nouveau site de Globalpronet, en cours de création : « Spécialiste du nettoyage de fin de bail à Genève », boutons Réserver ma fin de bail et Appeler.",
};

export type Project = {
  id: string;
  name: string;
  /** One plain sentence for the home page: what it is and for whom, no jargon. */
  summary: string;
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

type Dated = {
  when: string;
  what: string;
  where: string;
  doc?: { href: string; label: string } | null;
};

export type Folio = {
  meta: { title: string; description: string; ogAlt: string; locale: string };
  ui: {
    hero: {
      connecting: string;
      connected: string;
      objectsLabel: string;
      objects: { id: string; thing: string; project: string }[];
    };
    skip: string;
    introLabel: string;
    nav: {
      projects: string;
      path: string;
      contact: string;
      cv: string;
      otherLang: string;
    };
    otherLangLabel: string;
    projects: string;
    sideProjects: string;
    path: string;
    education: string;
    certifications: string;
    skills: string;
    skillsTech: string;
    skillsWhere: string;
    contact: string;
    contactLead: string;
    writeMail: string;
    copyMail: string;
    copied: string;
    phone: string;
    cardTitle: string;
    quoteSource: string;
    viewProject: string;
    role: string;
    tech: string;
    before: string;
    after: string;
    fibaBefore: string[];
    fibaAfter: string[];
    backToProjects: string;
    nextProject: string;
    stack: string;
    links: string;
    documents: string;
    letter: { title: string; alt: string; download: string };
    diploma: { title: string; alt: string; download: string };
    footer: string;
  };
  profile: {
    name: string;
    title: string;
    portraitAlt: string;
    hello: string;
    about: string[];
    facts: { label: string; value: string }[];
  };
  projects: Project[];
  quoteAuthor: string;
  sideProjects: { name: string; text: string; href: string }[];
  timeline: Dated[];
  education: Dated[];
  certifications: Dated[];
  skills: { tech: string; where: string; plain: string }[];
};

const fr: Folio = {
  meta: {
    title: "Adel Djahnit, développeur fullstack React et .NET | Genève",
    description:
      "Développeur fullstack (React, .NET, Azure), permis G. Projets : FIBA, Bonee, Viktra, Kunagi.",
    ogAlt:
      "Adel Djahnit, développeur fullstack (React, .NET, Azure)",
    locale: "fr_FR",
  },
  ui: {
    hero: {
      connecting: "Connexion en cours",
      connected: "Connecté",
      objectsLabel: "Les objets du bureau, et le projet que chacun représente",
      objects: [
        { id: "viktra", thing: "L'ordinateur", project: "Viktra" },
        { id: "bonee", thing: "Le téléphone bleu", project: "Bonee" },
        { id: "kunagi", thing: "Le téléphone blanc", project: "Kunagi" },
        { id: "globalpronet", thing: "La tablette", project: "Globalpronet" },
        { id: "fiba", thing: "Le ballon", project: "FIBA" },
        { id: "profil", thing: "Le cadre", project: "moi, au lac d'Oeschinen" },
      ],
    },
    skip: "Aller aux projets",
    introLabel: "En bref",
    nav: {
      projects: "Projets",
      path: "Parcours",
      contact: "Contact",
      cv: "CV en PDF",
      otherLang: "English",
    },
    otherLangLabel: "Read this page in English",
    projects: "Projets",
    sideProjects: "Projets d'études",
    path: "Parcours",
    education: "Formation",
    certifications: "Certifications",
    skills: "Technologies",
    skillsTech: "Technologies",
    skillsWhere: "Projets",
    contact: "Contact",
    contactLead:
      "Un poste à pourvoir, une question sur un projet : le plus simple est de m'écrire ou de m'appeler. Je suis disponible immédiatement, en Suisse romande.",
    writeMail: "Écrire un mail",
    copyMail: "Copier l'adresse",
    copied: "Adresse copiée",
    phone: "Téléphone",
    cardTitle: "Développeur fullstack",
    quoteSource: "dans sa lettre de recommandation.",
    viewProject: "Voir le projet",
    role: "Mon rôle",
    tech: "Technologies",
    before: "Avant",
    after: "Après",
    fibaBefore: [
      "Formulaire papier",
      "Échanges avec le staff",
      "Accès créés à la main",
    ],
    fibaAfter: [
      "Demande en ligne",
      "Validation par le staff",
      "Accès créés automatiquement",
    ],
    backToProjects: "Tous les projets",
    nextProject: "Projet suivant",
    stack: "Technologies",
    links: "Liens",
    documents: "Recommandation et diplôme",
    letter: {
      title: "Lettre de recommandation",
      alt: "Première page de la lettre de recommandation d'Hélène Cayla, fondatrice de Kunagi",
      download: "Télécharger la lettre (PDF)",
    },
    diploma: {
      title: "Diplôme",
      alt: "Attestation de réussite du Mastère Expert Développement Web, YNOV Bordeaux",
      download: "Télécharger l'attestation (PDF)",
    },
    footer: "Conçu et développé par Adel Djahnit.",
  },
  profile: {
    name: "Adel Djahnit",
    title: "développeur fullstack React et .NET",
    portraitAlt:
      "Adel Djahnit, assis sur un rocher au bord d'une rivière, en t-shirt noir.",
    hello: "Bonjour, je suis Adel.",
    about: [
      "J'ai 26 ans et je suis développeur fullstack, côté web comme côté mobile.",
      "Je viens de terminer six mois de stage à la FIBA, à Mies, où j'ai développé une application métier en React et ASP.NET Core sur l'infrastructure Azure de la fédération. Avant, j'ai passé deux ans en alternance chez Kunagi pendant mon Mastère à YNOV Bordeaux, souvent seul développeur sur une application mobile en production.",
      "En parallèle, j'ai développé Bonee, une application de budget publiée sur l'App Store et Google Play.",
      "Hors écran, je fais du judo depuis l'enfance : je suis troisième dan, et j'ai fait partie du bureau de mon club, où j'organisais la logistique des compétitions et les bénévoles. J'aime aussi la course à pied, le street workout et les voyages avec mes amis, dernièrement au Japon et au Vietnam.",
      "Je cherche un poste de développeur en CDI en Suisse romande, et je suis disponible tout de suite.",
    ],
    facts: [
      { label: "Poste recherché", value: "Développeur fullstack, cantons de Genève et de Vaud" },
      { label: "Permis", value: "Permis G" },
      { label: "Disponibilité", value: "De suite" },
      { label: "Langues", value: "Français (langue maternelle), anglais B2, espagnol A2" },
      { label: "Certification", value: "Azure Administrator (AZ-104), examen en janvier 2027" },
    ],
  },
  projects: [
    {
      id: "fiba",
      summary:
        "Pour la Fédération Internationale de Basketball : une demande en ligne remplace le formulaire papier que les organisations remplissaient pour accéder à ses données.",
      name: "FIBA",
      when: "Juin à novembre 2026",
      role: "Développeur fullstack, stage",
      problem:
        "Une organisation qui voulait accéder à l'API de données de la fédération passait par un formulaire papier, puis par plusieurs échanges avec le staff avant d'obtenir ses accès.",
      built:
        "J'ai développé le formulaire de souscription qui remplace ce circuit : l'organisation renseigne ses informations, le staff valide la demande, puis les accès sont créés automatiquement. C# et ASP.NET Core côté serveur, Next.js et React côté interface, sur l'infrastructure Azure de la fédération.",
      result: "Le formulaire est opérationnel et remplace le circuit papier.",
      stack: [
        "C#",
        "ASP.NET Core",
        "Next.js",
        "React",
        "Azure SQL",
        "Azure DevOps",
      ],
      links: [],
      note: "Projet interne, non public.",
      images: [],
    },
    {
      id: "bonee",
      summary:
        "Une application pour gérer son budget et épargner, disponible sur iPhone et Android.",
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
      summary:
        "Le site de mon agence web : onze pages, un formulaire de contact et un ordinateur en 3D animé.",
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
      id: "globalpronet",
      summary:
        "Le nouveau site d'une entreprise de nettoyage de fin de bail à Genève.",
      name: "Globalpronet",
      when: "Depuis novembre 2026",
      role: "Conception et développement",
      problem:
        "Globalpronet nettoie les logements en fin de bail à Genève et dans le canton de Vaud, avec une garantie de remise des clés. Je refais son site, qui remplacera l'actuel.",
      built:
        "Un site en PHP, pour un hébergement chez Infomaniak : les pages du site, une demande de devis guidée, l'envoi des demandes par e-mail et les avis Google. Les textes reprennent ceux de l'entreprise.",
      result:
        "En cours de création : le site est en test et n'est pas encore indexé. Mise en ligne prévue fin décembre 2026.",
      stack: ["PHP", "HTML", "CSS", "JavaScript", "Infomaniak"],
      links: [],
      note: "En cours de création.",
      images: [GLOBALPRONET_SHOT],
    },
    {
      id: "ornelay",
      summary:
        "Le site d'un office notarial : une vingtaine de pages, un calcul des frais de notaire et une prise de rendez-vous.",
      name: "Office notarial d'Ornelay",
      when: "Novembre 2026",
      role: "Conception et développement",
      problem:
        "Le site complet d'un office notarial imaginaire du Pays de Gex, réalisé comme étude de cas.",
      built:
        "Une vingtaine de pages, un calcul des frais de notaire et une demande de rendez-vous.",
      result: "En ligne, en démonstration.",
      stack: [
        "Next.js",
        "React",
        "TypeScript",
        "CSS",
        "Playwright",
        "axe-core",
        "Lighthouse",
      ],
      links: [{ href: ORNELAY_URL, label: "Voir le site de démonstration" }],
      note: "Exemple fictif.",
      images: [ORNELAY_SHOT],
    },
    {
      id: "kunagi",
      summary:
        "L'application d'une résidence : réservations, évènements et entraide entre voisins, sur iPhone et Android.",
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
      images: KUNAGI_SHOTS,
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
    {
      when: "Juin à nov. 2026",
      what: "Développeur fullstack, stage",
      where: "FIBA, Mies",
    },
    {
      when: "Juil. 2023 à oct. 2025",
      what: "Développeur fullstack, alternance",
      where: "Kunagi",
    },
    {
      when: "Mai à sept. 2022",
      what: "Développeur web",
      where:
        "OsUp : prototype de rapprochement bancaire en Vue.js, site vitrine sur Wix",
    },
    {
      when: "Mars à juin 2021",
      what: "Développeur web",
      where: "JSL Judo : site associatif en Symfony",
    },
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
  certifications: [
    {
      when: "Janvier 2027",
      what: "Microsoft Certified : Azure Administrator Associate (AZ-104)",
      where: "En cours de préparation, examen prévu en janvier 2027",
      doc: null,
    },
  ],
  skills: [
    {
      tech: "React, Next.js",
      where: "FIBA, Viktra, ce portfolio",
      plain:
        "Les pages et les écrans d'un site ou d'une application web, ce que l'on voit dans le navigateur.",
    },
    {
      tech: "C#, ASP.NET Core",
      where: "FIBA",
      plain:
        "La partie serveur : les règles, les calculs et l'accès aux données.",
    },
    {
      tech: "Azure SQL, Azure DevOps",
      where: "FIBA",
      plain:
        "La base de données et la mise en ligne automatique, dans le cloud de Microsoft.",
    },
    {
      tech: "React Native, Expo, Laravel",
      where: "Kunagi",
      plain:
        "Une application iPhone et Android, et le serveur qui la fait tourner.",
    },
    {
      tech: "Flutter, Dart, RevenueCat",
      where: "Bonee",
      plain:
        "Une application iPhone et Android écrite une seule fois, avec ses abonnements.",
    },
    {
      tech: "Vue.js",
      where: "OsUp",
      plain: "Des interfaces web, comme React.",
    },
    {
      tech: "Symfony",
      where: "JSL Judo",
      plain: "Un site en PHP avec son espace d'administration.",
    },
    {
      tech: "Node.js, Terraform, Docker, Git",
      where: "Formation et projets d'études",
      plain:
        "Des serveurs en JavaScript, l'infrastructure décrite en code, des conteneurs et le suivi des versions.",
    },
  ],
};

const en: Folio = {
  meta: {
    title: "Adel Djahnit, fullstack developer, React and .NET | Geneva",
    description:
      "Fullstack developer (React, .NET, Azure), G permit. Projects: FIBA, Bonee, Viktra, Kunagi.",
    ogAlt:
      "Adel Djahnit, fullstack developer (React, .NET, Azure)",
    locale: "en_GB",
  },
  ui: {
    hero: {
      connecting: "Connecting",
      connected: "Connected",
      objectsLabel:
        "The objects on the desk, and the project each one stands for",
      objects: [
        { id: "viktra", thing: "The laptop", project: "Viktra" },
        { id: "bonee", thing: "The blue phone", project: "Bonee" },
        { id: "kunagi", thing: "The white phone", project: "Kunagi" },
        { id: "globalpronet", thing: "The tablet", project: "Globalpronet" },
        { id: "fiba", thing: "The ball", project: "FIBA" },
        { id: "profil", thing: "The frame", project: "me, at Lake Oeschinen" },
      ],
    },
    skip: "Skip to projects",
    introLabel: "In short",
    nav: {
      projects: "Projects",
      path: "Experience",
      contact: "Contact",
      cv: "CV (PDF, French)",
      otherLang: "Français",
    },
    otherLangLabel: "Lire cette page en français",
    projects: "Projects",
    sideProjects: "Student projects",
    path: "Experience",
    education: "Education",
    certifications: "Certifications",
    skills: "Technologies",
    skillsTech: "Technologies",
    skillsWhere: "Projects",
    contact: "Contact",
    contactLead:
      "A role to fill, a question about a project: the easiest is to email or call me. I can start right away, in French-speaking Switzerland.",
    writeMail: "Write an email",
    copyMail: "Copy the address",
    copied: "Address copied",
    phone: "Phone",
    cardTitle: "Fullstack developer",
    quoteSource: "in her recommendation letter, translated from French.",
    viewProject: "See the project",
    role: "My role",
    tech: "Technologies",
    before: "Before",
    after: "After",
    fibaBefore: [
      "Paper form",
      "Exchanges with staff",
      "Access created by hand",
    ],
    fibaAfter: [
      "Online request",
      "Approval by staff",
      "Access created automatically",
    ],
    backToProjects: "All projects",
    nextProject: "Next project",
    stack: "Technologies",
    links: "Links",
    documents: "Recommendation and diploma",
    letter: {
      title: "Recommendation letter (French)",
      alt: "First page of the recommendation letter from Hélène Cayla, founder of Kunagi",
      download: "Download the letter (PDF)",
    },
    diploma: {
      title: "Diploma (French)",
      alt: "Certificate of the Mastère Expert Développement Web, YNOV Bordeaux",
      download: "Download the certificate (PDF)",
    },
    footer: "Designed and built by Adel Djahnit.",
  },
  profile: {
    name: "Adel Djahnit",
    title: "fullstack developer, React and .NET",
    portraitAlt:
      "Adel Djahnit, sitting on a rock by a river, in a black T-shirt.",
    hello: "Hi, I'm Adel.",
    about: [
      "I'm 26 and a fullstack developer, on the web and on mobile.",
      "I have just finished a six-month internship at FIBA in Mies, where I built a business application with React and ASP.NET Core on the federation's Azure infrastructure. Before that, I spent two years as a work-study developer at Kunagi during my master's at YNOV Bordeaux, often the only developer on a mobile app in production.",
      "Alongside, I built Bonee, a budgeting app published on the App Store and Google Play.",
      "Away from the screen, I have practised judo since childhood: I'm a third dan, and I sat on my club's committee, where I organised the logistics of competitions and the volunteers. I also enjoy running, street workout and travelling with my friends, most recently to Japan and Vietnam.",
      "I'm looking for a permanent developer position in French-speaking Switzerland, and I can start right away.",
    ],
    facts: [
      { label: "Looking for", value: "Fullstack developer role, cantons of Geneva and Vaud" },
      { label: "Work permit", value: "G permit" },
      { label: "Availability", value: "Immediately" },
      { label: "Languages", value: "French (native), English B2, Spanish A2" },
      { label: "Certification", value: "Azure Administrator (AZ-104), exam in January 2027" },
    ],
  },
  projects: [
    {
      id: "fiba",
      summary:
        "For the International Basketball Federation: an online request replaces the paper form organisations filled in to access its data.",
      name: "FIBA",
      when: "June to November 2026",
      role: "Fullstack developer, internship",
      problem:
        "An organisation that wanted access to the federation's data API had to fill in a paper form, then go through several exchanges with staff before getting access.",
      built:
        "I built the subscription form that replaces this process: the organisation enters its details, staff approve the request, and access is then created automatically. C# and ASP.NET Core on the server, Next.js and React for the interface, on the federation's Azure infrastructure.",
      result: "The form is live and replaces the paper process.",
      stack: [
        "C#",
        "ASP.NET Core",
        "Next.js",
        "React",
        "Azure SQL",
        "Azure DevOps",
      ],
      links: [],
      note: "Internal project, not public.",
      images: [],
    },
    {
      id: "bonee",
      summary:
        "An app to manage your budget and save money, on iPhone and Android.",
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
      images: inEnglish(BONEE_SHOTS),
    },
    {
      id: "viktra",
      summary:
        "The website of my web agency: eleven pages, a contact form and an animated 3D laptop.",
      name: "Viktra",
      when: "2026",
      role: "Design and development",
      problem: "The website of my web agency, designed and built by me.",
      built:
        "Next.js on Vercel. One project serves two domains: a middleware shows the agency site on viktra.fr and keeps this portfolio on adeldjahnit.com. Eleven pages, a contact form as a Server Action sending through Resend, structured data on every page, and a 3D laptop animated on scroll, for large screens only.",
      result: "Online since 2 December 2026.",
      stack: ["Next.js", "React", "TypeScript", "Vercel", "Resend", "GSAP"],
      links: [
        { href: "https://www.viktra.fr", label: "www.viktra.fr (French)" },
      ],
      images: inEnglish([VIKTRA_SHOT]),
    },
    {
      id: "globalpronet",
      summary:
        "The new website of an end-of-lease cleaning company in Geneva.",
      name: "Globalpronet",
      when: "Since November 2026",
      role: "Design and development",
      problem:
        "Globalpronet cleans homes at the end of a lease in Geneva and the canton of Vaud, with a guarantee on the handover of the keys. I am rebuilding its website, which will replace the current one.",
      built:
        "A PHP website, to be hosted at Infomaniak: the site's pages, a guided quote request, requests sent by email and the Google reviews. The texts come from the company.",
      result:
        "In progress: the site is in testing and not indexed yet. Launch planned for the end of December 2026.",
      stack: ["PHP", "HTML", "CSS", "JavaScript", "Infomaniak"],
      links: [],
      note: "In progress.",
      images: inEnglish([GLOBALPRONET_SHOT]),
    },
    {
      id: "ornelay",
      summary:
        "The website of a notary's office: about twenty pages, a notary fee calculator and appointment booking.",
      name: "Office notarial d'Ornelay",
      when: "November 2026",
      role: "Design and development",
      problem:
        "The full website of an imaginary notary's office in the Pays de Gex, built as a case study.",
      built:
        "About twenty pages, a notary fee calculator and an appointment request form.",
      result: "Online, as a demo.",
      stack: [
        "Next.js",
        "React",
        "TypeScript",
        "CSS",
        "Playwright",
        "axe-core",
        "Lighthouse",
      ],
      links: [{ href: ORNELAY_URL, label: "See the demo site (French)" }],
      note: "Fictional example.",
      images: inEnglish([ORNELAY_SHOT]),
    },
    {
      id: "kunagi",
      summary:
        "The app of a residence: bookings, events and help between neighbours, on iPhone and Android.",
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
      images: inEnglish(KUNAGI_SHOTS),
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
    {
      when: "June to Nov. 2026",
      what: "Fullstack developer, internship",
      where: "FIBA, Mies",
    },
    {
      when: "July 2023 to Oct. 2025",
      what: "Fullstack developer, work-study",
      where: "Kunagi",
    },
    {
      when: "May to Sept. 2022",
      what: "Web developer",
      where:
        "OsUp: bank reconciliation prototype in Vue.js, showcase site on Wix",
    },
    {
      when: "March to June 2021",
      what: "Web developer",
      where: "JSL Judo: club website in Symfony",
    },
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
  certifications: [
    {
      when: "January 2027",
      what: "Microsoft Certified: Azure Administrator Associate (AZ-104)",
      where: "In progress, exam scheduled for January 2027",
      doc: null,
    },
  ],
  skills: [
    {
      tech: "React, Next.js",
      where: "FIBA, Viktra, this portfolio",
      plain:
        "The pages and screens of a website or web app, what you see in the browser.",
    },
    {
      tech: "C#, ASP.NET Core",
      where: "FIBA",
      plain: "The server side: rules, calculations and access to data.",
    },
    {
      tech: "Azure SQL, Azure DevOps",
      where: "FIBA",
      plain: "The database and automatic deployment, on Microsoft's cloud.",
    },
    {
      tech: "React Native, Expo, Laravel",
      where: "Kunagi",
      plain: "An iPhone and Android app, and the server behind it.",
    },
    {
      tech: "Flutter, Dart, RevenueCat",
      where: "Bonee",
      plain: "An iPhone and Android app written once, with its subscriptions.",
    },
    { tech: "Vue.js", where: "OsUp", plain: "Web interfaces, like React." },
    {
      tech: "Symfony",
      where: "JSL Judo",
      plain: "A PHP website with its admin area.",
    },
    {
      tech: "Node.js, Terraform, Docker, Git",
      where: "Studies and student projects",
      plain:
        "JavaScript servers, infrastructure written as code, containers and version control.",
    },
  ],
};

export const FOLIO: Record<Locale, Folio> = { fr, en };

/** Addresses of the portfolio pages; English pages live under /en. */
export const PATHS = {
  home: (locale: Locale) => (locale === "fr" ? "/" : "/en"),
  project: (locale: Locale, id: string) =>
    `${locale === "fr" ? "" : "/en"}/projets/${id}`,
  path: (locale: Locale) => `${locale === "fr" ? "" : "/en"}/parcours`,
  contact: (locale: Locale) => `${locale === "fr" ? "" : "/en"}/contact`,
};

export const PROJECT_IDS = FOLIO.fr.projects.map((project) => project.id);
