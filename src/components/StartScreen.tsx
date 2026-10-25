"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Birds } from "./Birds";
import { dissolve } from "./dissolve";
import { PixelIcon, iconCovers, type IconName } from "./PixelIcon";
import { PixelWordmark, wordmarkCovers } from "./PixelWordmark";
import { site } from "@/content/site";
import styles from "./StartScreen.module.css";

// The start screen: the name alone, with a VHS feel and little pink birds flying past. Only the
// letters themselves are the way in. Click the name and the letters dissolve
// pixel by pixel, then the Beats and Loops cards come in.
const LINKS: { icon: IconName; label: string; href: string; external: boolean }[] = [
  { icon: "instagram", label: "Instagram", href: site.instagramUrl, external: true },
  { icon: "email", label: "Email", href: `mailto:${site.email}`, external: false },
];

export function StartScreen({ name, href }: { name: string; href: string }) {
  const router = useRouter();
  const mark = useRef<HTMLHeadingElement | null>(null);
  // The name and the icons under it: the birds keep clear of all of it.
  const group = useRef<HTMLDivElement | null>(null);
  const icons = useRef<(HTMLElement | null)[]>([]);
  const [gone, setGone] = useState(false);
  const busy = useRef(false);
  // Dissolves under way (the name and the icons), so leaving mid-way can stop them.
  const running = useRef<(() => void)[]>([]);

  // Next keeps this page alive but hidden after you leave; show the name again when it hides.
  useEffect(
    () => () => {
      running.current.forEach((cancel) => cancel());
      running.current = [];
      busy.current = false;
      setGone(false);
      // Bring back icons that dissolved.
      icons.current.forEach((icon) => icon?.querySelector("svg")?.style.removeProperty("visibility"));
    },
    [],
  );

  const enter = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (busy.current) return;
    busy.current = true;
    const el = mark.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push(href);
      return;
    }
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
    // The icons under the name go with it.
    icons.current.forEach((icon, i) => {
      const svg = icon?.querySelector<SVGSVGElement>("svg");
      if (!svg) return;
      const kind = LINKS[i].icon;
      const hide = () => {
        svg.style.visibility = "hidden";
      };
      const cancel = dissolve(svg, hide, {
        cell: 2,
        dust: [accent],
        dustChance: 0.5,
        covers: (x, y) => iconCovers(kind, x, y, svg.getBoundingClientRect().width),
      });
      running.current.push(cancel);
    });
    const done = () => {
      setGone(true);
      router.push(href);
    };
    const cancel = dissolve(el, done, {
      dust: [accent],
      dustChance: 0.4,
      covers: (x, y) => wordmarkCovers(x, y, el.getBoundingClientRect().width),
    });
    running.current.push(cancel);
  };

  return (
    <div className={styles.start} data-gone={gone || undefined}>
      <span className={styles.scanlines} aria-hidden="true" />
      <Birds avoid={group} />
      <div ref={group} className={styles.group}>
        {/* Only the pixels of the name react: hover and click land on the letters, nowhere else. */}
        <Link href={href} className={styles.enter} aria-label={`${name}, enter`} onClick={enter} data-own-transition="">
          <h1 ref={mark} className={styles.mark}>
            <PixelWordmark className={styles.art} />
            <span className="sr-only">{name}</span>
          </h1>
        </Link>
        <ul className={styles.icons}>
          {LINKS.map((l, i) => (
            <li key={l.icon}>
              <a
                ref={(el) => {
                  icons.current[i] = el;
                }}
                href={l.href}
                className={styles.icon}
                aria-label={l.label}
                {...(l.external ? { target: "_blank", rel: "noreferrer" } : {})}
              >
                <PixelIcon name={l.icon} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
