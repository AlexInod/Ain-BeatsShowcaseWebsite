import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";
import { BouncingStar } from "./BouncingStar";
import styles from "./VhsCard.module.css";

type Props = {
  href: string;
  /** Read by screen readers in place of the visible parts. */
  label: string;
  title: string;
  meta?: string;
  /** The square face: a cover image, or a plain face from VhsCardFace. */
  face: ReactNode;
  /** Show the bouncing pixel star. */
  star?: boolean;
  /** Extra attributes for the link, e.g. to opt out of the page transition. */
  linkProps?: Record<string, string>;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
};

// A square card with an "open" band across it.
// On hover it looks like a worn VHS tape: a colour ghost slips out of register and scanlines appear.
// Nothing shakes.
export function VhsCard({ href, label, title, meta, face, star, linkProps, onClick, className }: Props) {
  return (
    <Link
      href={href}
      className={className ? `${styles.card} ${className}` : styles.card}
      aria-label={label}
      onClick={onClick}
      {...linkProps}
    >
      <div className={styles.frame} data-frame="">
        <div className={styles.picture}>{face}</div>
        <div className={styles.ghost} aria-hidden="true">
          {face}
        </div>
        {star && <BouncingStar />}
        <span className={styles.scanlines} aria-hidden="true" />

        <span className={styles.band} aria-hidden="true">
          <span className={styles.tab}>
            <svg viewBox="0 0 24 24" width="18" height="18">
              <circle cx="12" cy="12" r="10" fill="currentColor" />
              <path
                d="M8 12h7M12 8.5l3.5 3.5-3.5 3.5"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className={styles.bandText}>click anywhere to open</span>
        </span>
      </div>

      <div data-caption="">
        <p className={styles.title}>{title}</p>
        {meta && <p className={styles.meta}>{meta}</p>}
      </div>
    </Link>
  );
}

/** A plain dark face with one word set large, for cards with no picture. */
export function VhsCardFace({ text }: { text: string }) {
  return (
    <div className={styles.blank}>
      <span className={styles.blankLabel}>{text}</span>
    </div>
  );
}
