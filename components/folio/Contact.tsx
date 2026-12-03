"use client";

import { useRef, useState, type PointerEvent } from "react";

/* Mail button plus a copy button, for people whose mail app does not open on click. */
export function ContactActions({
  email,
  write,
  copy,
  copied,
}: {
  email: string;
  write: string;
  copy: string;
  copied: string;
}) {
  const [done, setDone] = useState(false);
  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(email);
      setDone(true);
      window.setTimeout(() => setDone(false), 2200);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }
  return (
    <div className="contact-actions">
      <a className="button" href={`mailto:${email}`}>
        {write}
      </a>
      <button
        type="button"
        className="button button--ghost"
        onClick={copyAddress}
      >
        <span aria-live="polite">{done ? copied : copy}</span>
      </button>
    </div>
  );
}

/* A paper business card under the lamp light. It tilts towards the pointer. */
export function BusinessCard({
  name,
  title,
  place,
  phone,
  phoneHref,
  email,
}: {
  name: string;
  title: string;
  place: string;
  phone: string;
  phoneHref: string;
  email: string;
}) {
  const card = useRef<HTMLDivElement>(null);

  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || !card.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = card.current.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    card.current.style.setProperty("--tilt-x", `${(-y * 10).toFixed(2)}deg`);
    card.current.style.setProperty("--tilt-y", `${(x * 12).toFixed(2)}deg`);
    card.current.style.setProperty(
      "--light-x",
      `${((x + 0.5) * 100).toFixed(1)}%`,
    );
    card.current.style.setProperty(
      "--light-y",
      `${((y + 0.5) * 100).toFixed(1)}%`,
    );
  }

  function leave() {
    card.current?.style.removeProperty("--tilt-x");
    card.current?.style.removeProperty("--tilt-y");
    card.current?.style.removeProperty("--light-x");
    card.current?.style.removeProperty("--light-y");
  }

  return (
    <div className="card-stage" onPointerMove={move} onPointerLeave={leave}>
      <div className="card" ref={card}>
        <div className="card-top">
          <p className="card-name">{name}</p>
          <p className="card-title">{title}</p>
        </div>
        <div className="card-bottom">
          <a href={phoneHref}>{phone}</a>
          <a href={`mailto:${email}`}>{email}</a>
          <span>{place}</span>
        </div>
      </div>
    </div>
  );
}
