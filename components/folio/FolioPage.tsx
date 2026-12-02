import type { Metadata } from "next";
import Image from "next/image";
import DeskHero from "@/components/folio/DeskHero";
import Ledger from "@/components/folio/Ledger";
import { CONTACT, FOLIO, REPO_URL, type Locale, type Project } from "@/lib/folio";

const PATH: Record<Locale, string> = { fr: "/", en: "/en" };

/** Metadata of / and /en, each pointing to the other one. */
export function folioMetadata(locale: Locale): Metadata {
  const { meta } = FOLIO[locale];
  return {
    title: meta.title,
    description: meta.description,
    metadataBase: new URL("https://www.adeldjahnit.com"),
    alternates: {
      canonical: PATH[locale],
      languages: { fr: PATH.fr, en: PATH.en, "x-default": PATH.fr },
    },
    openGraph: {
      type: "website",
      url: PATH[locale],
      siteName: "Adel Djahnit",
      locale: meta.locale,
      title: meta.title,
      description: meta.description,
      images: [{ url: "/og-adel-djahnit.png", width: 1200, height: 630, alt: meta.ogAlt }],
    },
    twitter: { card: "summary_large_image" },
  };
}

/** Build date, frozen at build time (the pages are static). */
function builtAt(locale: Locale) {
  return new Intl.DateTimeFormat(locale === "fr" ? "fr-CH" : "en-GB", {
    timeZone: "Europe/Zurich",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}

function ProjectRow({ project, locale }: { project: Project; locale: Locale }) {
  const { quoteAuthor, ui } = FOLIO[locale];
  const quote = project.id === "kunagi";
  return (
    <article className="project" id={project.id}>
      <header className="project-head">
        <h3>{project.name}</h3>
        <p className="project-when">{project.when}</p>
        <p className="project-role">{project.role}</p>
        {project.note ? <p className="project-note">{project.note}</p> : null}
      </header>

      <div className="project-body">
        <p>{project.problem}</p>
        <p>{project.built}</p>
        {quote ? (
          <blockquote className="project-quote">
            <p>{locale === "fr" ? `« ${project.result} »` : `“${project.result}”`}</p>
            <footer>
              {quoteAuthor}, {ui.quoteSource}
            </footer>
          </blockquote>
        ) : (
          <p className="project-result">{project.result}</p>
        )}
      </div>

      <div className="project-side">
        {project.images.length > 0 ? (
          <div className={`project-shots project-shots--${project.images.length > 1 ? "phones" : "screen"}`}>
            {project.images.map((image) => (
              <Image
                key={image.src}
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                sizes={
                  project.images.length > 1
                    ? "(max-width: 760px) 40vw, 150px"
                    : "(max-width: 760px) 92vw, 380px"
                }
              />
            ))}
          </div>
        ) : null}
        <p className="project-stack">{project.stack.join(", ")}</p>
        {project.links.length > 0 ? (
          <ul className="project-links">
            {project.links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target={link.href.startsWith("/") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}

export default function FolioPage({ locale }: { locale: Locale }) {
  const folio = FOLIO[locale];
  const { ui, profile } = folio;
  const other: Locale = locale === "fr" ? "en" : "fr";

  return (
    <div lang={locale}>
      <noscript>
        <style>{".desk-text{opacity:1!important;transform:none!important}"}</style>
      </noscript>
      <a className="skip" href="#projets">
        {ui.skip}
      </a>

      <header className="top">
        <a className="top-name" href={PATH[locale]}>
          {profile.name}
        </a>
        <nav aria-label="Sections">
          <a href="#projets">{ui.nav.projects}</a>
          <a href="#parcours">{ui.nav.path}</a>
          <a href="#contact">{ui.nav.contact}</a>
          <a href={CONTACT.cv}>{ui.nav.cv}</a>
          <a href={PATH[other]} hrefLang={other} lang={other} aria-label={ui.otherLangLabel}>
            {ui.nav.otherLang}
          </a>
        </nav>
      </header>

      <main>
        <DeskHero name={profile.name} title={profile.title} hero={ui.hero} />

        <section className="intro" id="profil" aria-label={ui.introLabel}>
          <div className="intro-lead">
            {profile.lead.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <div className="intro-side">
            <Image
              className="intro-portrait"
              src="/adel/portrait.jpg"
              alt={profile.portraitAlt}
              width={800}
              height={1000}
              sizes="(max-width: 760px) 60vw, 300px"
            />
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
          <div className="projects">
            {folio.projects.map((project) => (
              <ProjectRow key={project.id} project={project} locale={locale} />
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

        <section className="block block--split" id="parcours" aria-labelledby="parcours-title">
          <div>
            <h2 id="parcours-title">{ui.path}</h2>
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
                  <span className="dated-where">
                    {item.where}
                    {item.doc ? (
                      <>
                        {" "}
                        <a href={item.doc.href}>{item.doc.label}</a>
                      </>
                    ) : null}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="block" id="competences" aria-labelledby="competences-title">
          <h2 id="competences-title">{ui.skills}</h2>
          <table className="skills">
            <thead>
              <tr>
                <th scope="col">{ui.skillsTech}</th>
                <th scope="col">{ui.skillsWhere}</th>
              </tr>
            </thead>
            <tbody>
              {folio.skills.map((row) => (
                <tr key={row.tech}>
                  <th scope="row">{row.tech}</th>
                  <td>{row.where}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="block contact" id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">{ui.contact}</h2>
          <p className="contact-mail">
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </p>
          <ul className="contact-links">
            <li>
              <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
            </li>
            <li>
              <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={CONTACT.cv}>{ui.nav.cv}</a>
            </li>
          </ul>
        </section>
      </main>

      <footer className="backstage" aria-labelledby="backstage-title">
        <div className="backstage-head">
          <h2 id="backstage-title">{ui.backstage.title}</h2>
          <p>{ui.backstage.text}</p>
        </div>
        <Ledger
          labels={ui.backstage}
          locale={locale}
          sha={process.env.VERCEL_GIT_COMMIT_SHA ?? null}
          message={process.env.VERCEL_GIT_COMMIT_MESSAGE?.split("\n")[0] ?? null}
          branch={process.env.VERCEL_GIT_COMMIT_REF ?? null}
          builtAt={builtAt(locale)}
          region="fra1"
          repoUrl={REPO_URL}
        />
      </footer>
    </div>
  );
}
