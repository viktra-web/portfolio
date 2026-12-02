"use client";

// Shows the 12-column grid the page is built on, over the content. Key "g" or the button.
import { useEffect, useState } from "react";

export default function GridToggle({ show, hide }: { show: string; hide: string }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("show-grid", shown);
  }, [shown]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (event.key === "g" && !event.metaKey && !event.ctrlKey && !event.altKey) {
        setShown((value) => !value);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        className="grid-toggle"
        aria-pressed={shown}
        onClick={() => setShown((value) => !value)}
      >
        {shown ? hide : show}
        <kbd>G</kbd>
      </button>
      <div className="grid-overlay" aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => (
          <span key={index} />
        ))}
      </div>
    </>
  );
}
