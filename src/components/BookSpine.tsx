import Link from "next/link";
import type { CSSProperties } from "react";
import { spineLook } from "@/lib/spine";
import styles from "./BookSpine.module.css";

type BookSpineProps = {
  code: string;
  name: string;
  href?: string;
};

export function BookSpine({ code, name, href = `/mon/${encodeURIComponent(code)}` }: BookSpineProps) {
  const { height, tone } = spineLook(code);
  return (
    <Link
      href={href}
      className={styles.spine}
      style={{ "--spine-height": `${height}px`, "--spine-tone": `var(--${tone})` } as CSSProperties}
    >
      <span className={styles.code}>{code}</span>
      <span className={styles.name}>{name}</span>
    </Link>
  );
}
