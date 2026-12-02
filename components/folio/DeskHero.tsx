"use client";

// First screen: the 3D desk behind the name. The text is plain HTML on top, so it is read
// first by screen readers and search engines; the canvas is decoration plus shortcuts.
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { Folio } from "@/lib/folio";

const DeskScene = dynamic(() => import("./DeskScene"), { ssr: false });

type Props = {
  name: string;
  title: string;
  hero: Folio["ui"]["hero"];
  /** "/projets/" or "/en/projets/": an object's id is appended to it. */
  projectBase: string;
  homePath: string;
};

/** "profil" is the section under the desk; every other object is a project page. */
const hrefFor = (id: string, projectBase: string, homePath: string) =>
  id === "profil"
    ? `${homePath === "/" ? "" : homePath}#profil`
    : `${projectBase}${id}`;

export default function DeskHero({
  name,
  title,
  hero,
  projectBase,
  homePath,
}: Props) {
  const router = useRouter();
  const select = useCallback(
    (id: string) => {
      if (id === "profil") {
        document
          .getElementById("profil")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        router.push(hrefFor(id, projectBase, homePath));
      }
    },
    [router, projectBase, homePath],
  );
  const [ready, setReady] = useState(false);
  const [skip, setSkip] = useState(false);
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSkip(true);
      setIntroDone(true);
    }
    setReady(true);
  }, []);

  return (
    <section
      className={`desk${introDone ? " desk--on" : ""}`}
      aria-labelledby="intro-title"
    >
      <div className="desk-canvas" aria-hidden="true">
        {ready ? (
          <DeskScene
            skipIntro={skip}
            onIntroDone={() => setIntroDone(true)}
            onSelect={select}
          />
        ) : null}
      </div>

      <div className="desk-text">
        <h1 id="intro-title">
          {name}, {title}.
        </h1>
        <ul className="desk-objects" aria-label={hero.objectsLabel}>
          {hero.objects.map((object) => (
            <li key={object.id}>
              <Link href={hrefFor(object.id, projectBase, homePath)}>
                <span className="desk-object-thing">{object.thing}</span>{" "}
                {object.project}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {!introDone ? (
        <button
          type="button"
          className="desk-skip"
          onClick={() => {
            setSkip(true);
            setIntroDone(true);
          }}
        >
          {hero.skip}
        </button>
      ) : null}
    </section>
  );
}
