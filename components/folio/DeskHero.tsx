"use client";

// First screen: the 3D desk behind the name. The text is plain HTML on top, so it is read
// first by screen readers and search engines; the canvas is decoration plus shortcuts.
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Folio } from "@/lib/folio";
import type { TextArea } from "./DeskScene";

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
  const [percent, setPercent] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [shown, setShown] = useState(0);
  const began = useRef<number | null>(null);
  const [connected, setConnected] = useState(false);
  const [loaderGone, setLoaderGone] = useState(false);
  const onProgress = useCallback((value: number) => setPercent(value), []);

  // Where the title and the links sit, so the 3D objects are framed above them.
  const section = useRef<HTMLElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const links = useRef<HTMLUListElement>(null);
  const [area, setArea] = useState<TextArea | null>(null);
  useEffect(() => {
    const measure = () => {
      if (
        !section.current ||
        !text.current ||
        !heading.current ||
        !links.current
      )
        return;
      const box = section.current.getBoundingClientRect();
      // the text slides up when it appears: measure where it ends, not where it starts
      const slide = new DOMMatrixReadOnly(
        getComputedStyle(text.current).transform,
      ).m42;
      const range = document.createRange();
      range.selectNodeContents(heading.current);
      const words = range.getBoundingClientRect();
      const bar = document
        .querySelector(".top--overlay")
        ?.getBoundingClientRect();
      const next: TextArea = {
        ceiling: bar ? bar.bottom - box.top : 0,
        titleTop: words.top - box.top - slide,
        titleRight: words.right - box.left,
        linksTop: links.current.getBoundingClientRect().top - box.top - slide,
      };
      setArea((previous) =>
        previous &&
        (Object.keys(next) as (keyof TextArea)[]).every(
          (key) => Math.abs(previous[key] - next[key]) < 2,
        )
          ? previous
          : next,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (section.current) observer.observe(section.current);
    if (heading.current) observer.observe(heading.current);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, []);
  const onLoaded = useCallback(() => setLoaded(true), []);

  // The number follows the real loading but never goes back, never freezes and takes at
  // least MIN_MS, so the sequence reads even when everything is cached. While the real
  // progress is unknown it creeps slowly toward 95. Then "Connecté", the loader fades, the
  // lamp starts.
  const shownRef = useRef(0);
  useEffect(() => {
    const MIN_MS = 1300;
    // At most 150 % per second, and a long frame counts as 50 ms: after a pause of the
    // page (the 3D objects being prepared) the number keeps climbing evenly, no jump.
    const RATE = 150;
    if (began.current === null) began.current = performance.now();
    const start = began.current;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const byTime = Math.min(1, elapsed / MIN_MS) * 100;
      // Before the end: the real progress, or a slow creep when it is unknown, capped at 90 %.
      const creep = 90 * (1 - Math.exp(-elapsed / 2500));
      const goal =
        loaded && byTime >= 100
          ? 100
          : Math.min(
              byTime,
              loaded ? 100 : Math.min(90, Math.max(creep, percent * 0.9)),
            );
      const current = shownRef.current;
      const next =
        goal > current ? Math.min(goal, current + RATE * dt) : current;
      if (next !== current) {
        shownRef.current = next;
        setShown(next);
      }
      if (next >= 100) {
        setConnected(true);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [loaded, percent]);

  useEffect(() => {
    if (!connected) return;
    const timer = window.setTimeout(() => setLoaderGone(true), 600);
    return () => window.clearTimeout(timer);
  }, [connected]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSkip(true);
      setIntroDone(true);
    }
    setReady(true);
  }, []);

  return (
    <section
      ref={section}
      className={`desk${introDone ? " desk--on" : ""}`}
      aria-labelledby="intro-title"
    >
      <div className="desk-canvas" aria-hidden="true">
        {ready ? (
          <DeskScene
            area={area}
            skipIntro={skip}
            onIntroDone={() => setIntroDone(true)}
            onSelect={select}
            onProgress={onProgress}
            onLoaded={onLoaded}
            run={loaderGone}
          />
        ) : null}
      </div>

      <div className="desk-text" ref={text}>
        <h1 id="intro-title" ref={heading}>
          {name}, {title}.
        </h1>
        <ul className="desk-objects" ref={links} aria-label={hero.objectsLabel}>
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

      <div
        className={`desk-loader${connected ? " desk-loader--done" : ""}${loaderGone ? " desk-loader--gone" : ""}`}
        role="status"
        aria-live="polite"
      >
        {/* Wi-Fi symbol: the dot, then three waves that light up with the loading */}
        <svg className="desk-wifi" viewBox="4 10 56 42" aria-hidden="true">
          <circle
            className={`desk-wifi-dot${shown > 0 ? " is-on" : ""}`}
            cx="32"
            cy="47"
            r="4"
          />
          {[
            { d: "M23.51 38.51A12 12 0 0 1 40.49 38.51", at: 25 },
            { d: "M16.44 31.44A22 22 0 0 1 47.56 31.44", at: 50 },
            { d: "M9.37 24.37A32 32 0 0 1 54.63 24.37", at: 75 },
          ].map((wave, index) => (
            <path
              key={wave.d}
              className={`desk-wifi-wave${shown >= wave.at ? " is-on" : ""}`}
              style={{ animationDelay: `${index * 0.25}s` }}
              d={wave.d}
            />
          ))}
        </svg>
        <span className="desk-loader-text">
          {connected ? hero.connected : hero.connecting}
          {connected ? null : (
            <span className="desk-loader-dots" aria-hidden="true" />
          )}
        </span>
        <span className="desk-loader-percent" aria-hidden="true">
          {Math.round(shown)} %
        </span>
      </div>
    </section>
  );
}
