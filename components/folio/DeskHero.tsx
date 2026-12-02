"use client";

// First screen: the 3D desk behind the name. The text is plain HTML on top, so it is read
// first by screen readers and search engines; the canvas is decoration plus shortcuts.
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { Folio } from "@/lib/folio";

const DeskScene = dynamic(() => import("./DeskScene"), { ssr: false });

type Props = {
  name: string;
  title: string;
  hero: Folio["ui"]["hero"];
};

export default function DeskHero({ name, title, hero }: Props) {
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
    <section className={`desk${introDone ? " desk--on" : ""}`} aria-labelledby="intro-title">
      <div className="desk-canvas" aria-hidden="true">
        {ready ? <DeskScene skipIntro={skip} onIntroDone={() => setIntroDone(true)} /> : null}
      </div>

      <div className="desk-text">
        <h1 id="intro-title">
          {name}, {title}.
        </h1>
        <ul className="desk-objects" aria-label={hero.objectsLabel}>
          {hero.objects.map((object) => (
            <li key={object.id}>
              <a href={`#${object.id}`}>
                <span className="desk-object-thing">{object.thing}</span> {object.project}
              </a>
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
