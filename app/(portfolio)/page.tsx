import type { Metadata } from "next";
import Image from "next/image";
import GridToggle from "@/components/folio/GridToggle";
import Ledger from "@/components/folio/Ledger";
import {
  CONTACT,
  EDUCATION,
  KUNAGI_QUOTE_AUTHOR,
  PROFILE,
  PROJECTS,
  REPO_URL,
  SIDE_PROJECTS,
  SKILLS,
  TIMELINE,
  type Project,
} from "@/lib/folio";

const TITLE = "Adel Djahnit, développeur fullstack React et .NET | Genève";
const DESCRIPTION =
  "Développeur fullstack (React, .NET, Azure) à Divonne-les-Bains, à 20 minutes de Genève, permis G frontalier. Projets : FIBA, Bonee, Viktra, Kunagi.";

// Set on the page, not in the root layout: the Viktra pages keep their own previews.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  metadataBase: new URL("https://www.adeldjahnit.com"),
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Adel Djahnit",
    locale: "fr_FR",
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: "/og-adel-djahnit.png",
        width: 1200,
        height: 630,
        alt: "Adel Djahnit, développeur fullstack (React, .NET, Azure), près de Genève",
      },
    ],
  },
  twitter: { card: "summary_large_image" },
};

/** Build date, frozen at build time (the page is static). */
const BUILT_AT = new Intl.DateTimeFormat("fr-CH", {
  timeZone: "Europe/Zurich",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
}).format(new Date());

function ProjectRow({ project }: { project: Project }) {
  const kunagi = project.id === "kunagi";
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
        {kunagi ? (
          <blockquote className="project-quote">
            <p>« {project.result} »</p>
            <footer>{KUNAGI_QUOTE_AUTHOR}, dans sa lettre de recommandation.</footer>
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
                <a href={link.href} target={link.href.startsWith("/") ? undefined : "_blank"} rel="noopener noreferrer">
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

export default function Page() {
  return (
    <>
      <a className="skip" href="#projets">
        Aller aux projets
      </a>

      <header className="top">
        <a className="top-name" href="#">
          {PROFILE.name}
        </a>
        <nav aria-label="Sections">
          <a href="#projets">Projets</a>
          <a href="#parcours">Parcours</a>
          <a href="#contact">Contact</a>
          <a href={CONTACT.cv}>CV en PDF</a>
        </nav>
      </header>

      <main>
        <section className="intro" aria-labelledby="intro-title">
          <h1 id="intro-title">
            {PROFILE.name}, {PROFILE.title.charAt(0).toLowerCase() + PROFILE.title.slice(1)}.
          </h1>
          <div className="intro-lead">
            {PROFILE.lead.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <dl className="intro-facts">
            {PROFILE.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="block" id="projets" aria-labelledby="projets-title">
          <h2 id="projets-title">Projets</h2>
          <div className="projects">
            {PROJECTS.map((project) => (
              <ProjectRow key={project.id} project={project} />
            ))}
          </div>

          <h3 className="side-title">Projets d&apos;études</h3>
          <ul className="side-projects">
            {SIDE_PROJECTS.map((item) => (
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
            <h2 id="parcours-title">Parcours</h2>
            <ol className="dated">
              {TIMELINE.map((item) => (
                <li key={item.when}>
                  <span className="dated-when">{item.when}</span>
                  <span className="dated-what">{item.what}</span>
                  <span className="dated-where">{item.where}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 id="formation-title">Formation</h2>
            <ol className="dated">
              {EDUCATION.map((item) => (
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
          <h2 id="competences-title">Où j&apos;ai utilisé quoi</h2>
          <table className="skills">
            <thead>
              <tr>
                <th scope="col">Technologies</th>
                <th scope="col">Projets</th>
              </tr>
            </thead>
            <tbody>
              {SKILLS.map((row) => (
                <tr key={row.tech}>
                  <th scope="row">{row.tech}</th>
                  <td>{row.where}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="block contact" id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">Contact</h2>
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
              <a href={CONTACT.cv}>CV en PDF</a>
            </li>
          </ul>
        </section>
      </main>

      <footer className="backstage" aria-labelledby="backstage-title">
        <div className="backstage-head">
          <h2 id="backstage-title">Ce site, en direct</h2>
          <p>
            Les données réelles de cette page : la dernière modification de son code, sa mise en ligne, et ce
            que votre navigateur mesure en l&apos;ouvrant.
          </p>
          <GridToggle />
        </div>
        <Ledger
          sha={process.env.VERCEL_GIT_COMMIT_SHA ?? null}
          message={process.env.VERCEL_GIT_COMMIT_MESSAGE?.split("\n")[0] ?? null}
          branch={process.env.VERCEL_GIT_COMMIT_REF ?? null}
          builtAt={BUILT_AT}
          region="fra1"
          repoUrl={REPO_URL}
        />
      </footer>
    </>
  );
}
