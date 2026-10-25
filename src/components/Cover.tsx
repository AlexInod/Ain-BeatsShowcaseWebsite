import Image from "next/image";
import type { Pack } from "@/content/beats";
import styles from "./Cover.module.css";

// The square cover of a pack. With no image yet, a plain dark square with the month.
export function Cover({ pack, sizes, preload }: { pack: Pack; sizes: string; preload?: boolean }) {
  if (!pack.cover) {
    return (
      <div className={styles.blank} aria-hidden="true">
        <span className={styles.blankLabel}>{pack.label}</span>
      </div>
    );
  }
  return (
    <Image
      className={styles.image}
      src={pack.cover}
      alt=""
      fill
      sizes={sizes}
      preload={preload}
    />
  );
}
