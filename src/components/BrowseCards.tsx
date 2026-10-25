"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { dissolve } from "./dissolve";
import { VhsCard, VhsCardFace } from "./VhsCard";
import styles from "./BrowseCards.module.css";

type Section = { href: string; title: string; meta: string };

const SWITCH_OFF_MS = 460;

// The two cards after the start screen. The one you press stays where it is while the other
// switches off like a CRT; then the chosen card dissolves pixel by pixel and the packs come in.
export function BrowseCards({ sections }: { sections: Section[] }) {
  const router = useRouter();
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [dissolving, setDissolving] = useState(false);
  const [shattered, setShattered] = useState(false);
  const timers = useRef<number[]>([]);
  // A dissolve under way, so leaving the page can stop it before it moves on by itself.
  const cancelDissolve = useRef<(() => void) | null>(null);
  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  // Next keeps this page alive but hidden after you leave it. When it hides, put both cards back,
  // so coming back with the back link shows Beats and Loops again instead of the switched-off one.
  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
      cancelDissolve.current?.();
      cancelDissolve.current = null;
      setChosen(null);
      setDissolving(false);
      setShattered(false);
    },
    [],
  );

  const choose = (i: number) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (chosen !== null) return;
    const href = sections[i].href;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push(href);
      return;
    }

    setChosen(i);

    // Another link may have been followed in the meantime (the small name above the cards): the
    // page is then already switching off, and this card must not pull the visitor elsewhere.
    const leavingAnyway = () => document.documentElement.classList.contains("leaving");
    later(SWITCH_OFF_MS, () => {
      if (leavingAnyway()) return;
      const frame = items.current[i]?.querySelector<HTMLElement>("[data-frame]");
      setDissolving(true);
      const done = () => {
        if (leavingAnyway()) return;
        setShattered(true);
        router.push(href);
      };
      if (frame) cancelDissolve.current = dissolve(frame, done);
      else done();
    });
  };

  return (
    <ul
      className={styles.cards}
      data-choosing={chosen !== null || undefined}
      data-dissolving={dissolving || undefined}
      data-shattered={shattered || undefined}
    >
      {sections.map((s, i) => {
        const state = chosen === null ? undefined : chosen === i ? "chosen" : "off";
        return (
          <li
            key={s.href}
            ref={(el) => {
              items.current[i] = el;
            }}
            className={`enter ${styles.item}`}
            data-state={state}
            style={{ "--i": i } as CSSProperties}
          >
            <VhsCard
              href={s.href}
              label={`Open ${s.title}, ${s.meta}`}
              title={s.title}
              meta={s.meta}
              face={<VhsCardFace text={s.title} />}
              star
              linkProps={{ "data-own-transition": "" }}
              onClick={choose(i)}
            />
          </li>
        );
      })}
    </ul>
  );
}
