import type { ReactNode } from "react";
import styles from "./Parchment.module.css";

type ParchmentProps = {
  children: ReactNode;
  /** `clean` bỏ bộ lọc SVG, dùng cho danh sách nhiều thẻ để cuộn mượt trên điện thoại. */
  edge?: "rough" | "clean";
  className?: string;
};

export function Parchment({ children, edge = "rough", className = "" }: ParchmentProps) {
  return (
    <div className={`${styles.root} ${className}`}>
      <span aria-hidden="true" className={`${styles.sheet} ${edge === "rough" ? styles.rough : ""}`} />
      {children}
    </div>
  );
}
