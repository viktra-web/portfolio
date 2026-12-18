// The portfolio pages (server components): home, one page per project, path, contact.
// French at /..., English at /en/... Shared chrome: the top bar and "Ce site, en direct".
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import DeskHero from "@/components/folio/DeskHero";
import { BusinessCard, ContactActions } from "@/components/folio/Contact";
import { CONTACT, FOLIO, PATHS, type Locale, type Project } from "@/lib/folio";

const SITE = "https://www.adeldjahnit.com";
const other = (locale: Locale): Locale => (locale === "fr" ? "en" : "fr");

/** Metadata of a page that exists in both languages: `paths` gives its address in each. */
export function pageMetadata(
  locale: Locale,
  paths: Record<Locale, string>,
  title?: string,
  description?: string,
): Metadata {
  const { meta } = FOLIO[locale];
  const fullTitle = title ? `${title} | Adel Djahnit` : meta.title;
  const text = description ?? meta.description;
  return {
    title: fullTitle,
    description: text,
    metadataBase: new URL(SITE),
    alternates: {
      canonical: paths[locale],
      languages: { fr: paths.fr, en: paths.en, "x-default": paths.fr },
    },
    openGraph: {
      type: "website",
      url: paths[locale],
      siteName: "Adel Djahnit",
      locale: meta.locale,
      title: fullTitle,
      description: text,
      images: [
        {
          url: "/og-adel-djahnit.png",
          width: 1200,
          height: 630,
          alt: meta.ogAlt,
        },
      ],
    },
    twitter: { card: "summary_large_image" },
  };
}

function Shell({
  locale,
  otherPath,
  overlay = false,
  children,
}: {
  locale: Locale;
  /** Same page in the other language. */
  otherPath: string;
  /** Top bar over the 3D desk (home) or in the flow (other pages). */
  overlay?: boolean;
  children: ReactNode;
}) {
  const { ui, profile } = FOLIO[locale];
  return (
    <div lang={locale}>
      <noscript>
        <style>
          {".desk-text{opacity:1!important;transform:none!important}"}
        </style>
      </noscript>
      <a className="skip" href="#contenu">
        {ui.skip}
      </a>
      <header className={`top${overlay ? " top--overlay" : ""}`}>
        <Link className="top-name" href={PATHS.home(locale)}>
          {profile.name}
        </Link>
        <nav aria-label="Sections">
          <Link href={`${PATHS.home(locale)}#projets`}>{ui.nav.projects}</Link>
          <Link href={PATHS.path(locale)}>{ui.nav.path}</Link>
          <Link href={PATHS.contact(locale)}>{ui.nav.contact}</Link>
          <a href={CONTACT.cv}>{ui.nav.cv}</a>
          <Link
            href={otherPath}
            hrefLang={other(locale)}
            lang={other(locale)}
            aria-label={ui.otherLangLabel}
          >
            {ui.nav.otherLang}
          </Link>
        </nav>
      </header>

      {children}

      <footer className="foot">
        <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        <p>{ui.footer}</p>
      </footer>
    </div>
  );
}

function Shots({
  project,
  large = false,
}: {
  project: Project;
  large?: boolean;
}) {
  if (project.images.length === 0) return null;
  const phones = project.images[0].height > project.images[0].width;
  return (
    <div
      className={`project-shots project-shots--${phones ? "phones" : "screen"}${large ? " project-shots--large" : ""}`}
    >
      {project.images.map((image) => (
        <Image
          key={image.src}
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes={
            phones
              ? large
                ? "(max-width: 760px) 45vw, 260px"
                : "(max-width: 760px) 40vw, 150px"
              : large
                ? "(max-width: 760px) 92vw, 760px"
                : "(max-width: 760px) 92vw, 380px"
          }
        />
      ))}
    </div>
  );
}

/** FIBA has no public screen: its before/after process, drawn in HTML. */
function FibaFlow({ locale }: { locale: Locale }) {
  const { ui } = FOLIO[locale];
  return (
    <div
      className="flow"
      role="img"
      aria-label={`${ui.before} : ${ui.fibaBefore.join(", ")}. ${ui.after} : ${ui.fibaAfter.join(", ")}.`}
    >
      {[
        { title: ui.before, steps: ui.fibaBefore, after: false },
        { title: ui.after, steps: ui.fibaAfter, after: true },
      ].map((column) => (
        <div
          key={column.title}
          className={`flow-col${column.after ? " flow-col--after" : ""}`}
        >
          <span className="flow-title">{column.title}</span>
          <ol>
            {column.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

/** One project on the home page: a picture, one plain sentence, the role, then the tech. */
function ProjectFeature({
  project,
  locale,
  flip,
}: {
  project: Project;
  locale: Locale;
  flip: boolean;
}) {
  const { ui } = FOLIO[locale];
  const href = PATHS.project(locale, project.id);
  return (
    <article className={`feature${flip ? " feature--flip" : ""}`}>
      <Link
        className="feature-visual"
        href={href}
        tabIndex={-1}
        aria-hidden="true"
      >
        {project.id === "fiba" ? (
          <FibaFlow locale={locale} />
        ) : (
          <Shots project={project} />
        )}
      </Link>
      <div className="feature-text">
        <h3>
          <Link href={href}>{project.name}</Link>
        </h3>
        {project.note ? <p className="project-note">{project.note}</p> : null}
        <p className="feature-summary">{project.summary}</p>
        <dl className="feature-facts">
          <div>
            <dt>{ui.role}</dt>
            <dd>
              {project.role},{" "}
              {project.when.charAt(0).toLowerCase() + project.when.slice(1)}
            </dd>
          </div>
          <div>
            <dt>{ui.tech}</dt>
            <dd>{project.stack.join(", ")}</dd>
          </div>
        </dl>
        <Link className="feature-more" href={href}>
          {ui.viewProject}
        </Link>
      </div>
    </article>
  );
}

/* ---------- Home ---------- */

export function HomePage({ locale }: { locale: Locale }) {
  const folio = FOLIO[locale];
  const { ui, profile } = folio;
  return (
    <Shell locale={locale} otherPath={PATHS.home(other(locale))} overlay>
      <main id="contenu">
        <DeskHero
          name={profile.name}
          title={profile.title}
          hero={ui.hero}
          projectBase={PATHS.project(locale, "")}
          homePath={PATHS.home(locale)}
        />

        <section className="about" id="profil" aria-labelledby="profil-title">
          <div className="about-photos">
            <Image
              className="about-portrait"
              src="/adel/portrait.jpg"
              alt={profile.portraitAlt}
              width={800}
              height={1000}
              sizes="(max-width: 760px) 80vw, 460px"
            />
          </div>
          <div className="about-text">
            <h2 id="profil-title">{profile.hello}</h2>
            {profile.about.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <dl className="intro-facts">
              {profile.facts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="block" id="projets" aria-labelledby="projets-title">
          <h2 id="projets-title">{ui.projects}</h2>
          <div className="features">
            {folio.projects.map((project, index) => (
              <ProjectFeature
                key={project.id}
                project={project}
                locale={locale}
                flip={index % 2 === 1}
              />
            ))}
          </div>

          <h3 className="side-title">{ui.sideProjects}</h3>
          <ul className="side-projects">
            {folio.sideProjects.map((item) => (
              <li key={item.name}>
                <a href={item.href} target="_blank" rel="noopener noreferrer">
                  {item.name}
                </a>
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </section>

        <Documents locale={locale} id="recommandation" />

        <section
          className="block"
          id="competences"
          aria-labelledby="competences-home-title"
        >
          <h2 id="competences-home-title">{ui.skills}</h2>
          <SkillList locale={locale} />
        </section>
      </main>
    </Shell>
  );
}

/* One line per group of tools: the names, what they are for in plain words, where I used them. */
function SkillList({ locale }: { locale: Locale }) {
  const folio = FOLIO[locale];
  return (
    <ul className="side-projects skill-list">
      {folio.skills.map((row) => (
        <li key={row.tech}>
          <strong>{row.tech}</strong>
          <span>
            {row.plain} <em>{row.where}.</em>
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ---------- One project ---------- */

export function ProjectPage({ locale, id }: { locale: Locale; id: string }) {
  const folio = FOLIO[locale];
  const { ui } = folio;
  const index = folio.projects.findIndex((item) => item.id === id);
  const project = folio.projects[index];
  const next = folio.projects[(index + 1) % folio.projects.length];
  const quote = project.id === "kunagi";
  return (
    <Shell locale={locale} otherPath={PATHS.project(other(locale), id)}>
      <main id="contenu" className="case">
        <header className="case-head">
          <Link className="case-back" href={`${PATHS.home(locale)}#projets`}>
            {ui.backToProjects}
          </Link>
          <h1>{project.name}</h1>
          <p className="case-meta">
            {project.when},{" "}
            {project.role.charAt(0).toLowerCase() + project.role.slice(1)}
          </p>
          {project.note ? <p className="project-note">{project.note}</p> : null}
        </header>

        <div className="case-shots">
          <Shots project={project} large />
        </div>

        <div className="case-body">
          <p className="case-lead">{project.problem}</p>
          <p>{project.built}</p>
          {quote ? (
            <blockquote className="project-quote">
              <p>
                {locale === "fr"
                  ? `« ${project.result} »`
                  : `“${project.result}”`}
              </p>
              <footer>
                {folio.quoteAuthor}, {ui.quoteSource}
              </footer>
            </blockquote>
          ) : (
            <p className="project-result">{project.result}</p>
          )}
        </div>

        <dl className="case-facts">
          <div>
            <dt>{ui.stack}</dt>
            <dd>{project.stack.join(", ")}</dd>
          </div>
          {project.links.length > 0 ? (
            <div>
              <dt>{ui.links}</dt>
              <dd>
                <ul className="project-links">
                  {project.links.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        target={
                          link.href.startsWith("/") ? undefined : "_blank"
                        }
                        rel="noopener noreferrer"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ) : null}
        </dl>

        <nav className="case-next" aria-label={ui.nextProject}>
          <span>{ui.nextProject}</span>
          <Link href={PATHS.project(locale, next.id)}>{next.name}</Link>
        </nav>
      </main>
    </Shell>
  );
}

/* ---------- Path: experience, education, skills, documents ---------- */

export function PathPage({ locale }: { locale: Locale }) {
  const folio = FOLIO[locale];
  const { ui } = folio;
  return (
    <Shell locale={locale} otherPath={PATHS.path(other(locale))}>
      <main id="contenu">
        <section
          className="block block--first block--split"
          aria-labelledby="parcours-title"
        >
          <div>
            <h1 id="parcours-title">{ui.path}</h1>
            <ol className="dated">
              {folio.timeline.map((item) => (
                <li key={item.when}>
                  <span className="dated-when">{item.when}</span>
                  <span className="dated-what">{item.what}</span>
                  <span className="dated-where">{item.where}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 id="formation-title">{ui.education}</h2>
            <ol className="dated">
              {folio.education.map((item) => (
                <li key={item.when}>
                  <span className="dated-when">{item.when}</span>
                  <span className="dated-what">{item.what}</span>
                  <span className="dated-where">{item.where}</span>
                </li>
              ))}
            </ol>
            <h2 id="certifications-title">{ui.certifications}</h2>
            <ol className="dated">
              {folio.certifications.map((item) => (
                <li key={item.what}>
                  <span className="dated-when">{item.when}</span>
                  <span className="dated-what">{item.what}</span>
                  <span className="dated-where">{item.where}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="block" aria-labelledby="competences-title">
          <h2 id="competences-title">{ui.skills}</h2>
          <SkillList locale={locale} />
        </section>

        <Documents locale={locale} />
      </main>
    </Shell>
  );
}

/* Recommendation letter and diploma, shown on the home page and on the path page. */
function Documents({ locale, id }: { locale: Locale; id?: string }) {
  const { ui } = FOLIO[locale];
  return (
    <section className="block" id={id} aria-labelledby={`${id ?? "documents"}-title`}>
      <h2 id={`${id ?? "documents"}-title`}>{ui.documents}</h2>
      <div className="documents">
        {[
          {
            ...ui.letter,
            image: "/recommendation-letter.jpg",
            pdf: "/recommendation-letter.pdf",
          },
          { ...ui.diploma, image: "/diploma.jpg", pdf: "/diploma.pdf" },
        ].map((doc) => (
          <figure key={doc.pdf}>
            <a href={doc.pdf} target="_blank" rel="noopener noreferrer">
              <Image
                src={doc.image}
                alt={doc.alt}
                width={1488}
                height={2104}
                sizes="(max-width: 760px) 92vw, 340px"
              />
            </a>
            <figcaption>
              <span>{doc.title}</span>
              <a href={doc.pdf} target="_blank" rel="noopener noreferrer">
                {doc.download}
              </a>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/* ---------- Contact ---------- */

export function ContactPage({ locale }: { locale: Locale }) {
  const { ui, profile } = FOLIO[locale];
  return (
    <Shell locale={locale} otherPath={PATHS.contact(other(locale))}>
      <main id="contenu">
        <section
          className="block block--first contact"
          aria-labelledby="contact-title"
        >
          <div className="contact-text">
            <h1 id="contact-title">{ui.contact}</h1>
            <p className="contact-lead">{ui.contactLead}</p>
            <ContactActions
              email={CONTACT.email}
              write={ui.writeMail}
              copy={ui.copyMail}
              copied={ui.copied}
            />
            <ul className="contact-links">
              <li>
                <span>{ui.phone}</span>
                <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
              </li>
              <li>
                <span>LinkedIn</span>
                <a
                  href={CONTACT.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {profile.name}
                </a>
              </li>
              <li>
                <span>CV</span>
                <a href={CONTACT.cv}>{ui.nav.cv}</a>
              </li>
            </ul>
          </div>
          <BusinessCard
            name={profile.name}
            title={ui.cardTitle}
            phone={CONTACT.phone}
            phoneHref={CONTACT.phoneHref}
            email={CONTACT.email}
          />
        </section>
      </main>
    </Shell>
  );
}
