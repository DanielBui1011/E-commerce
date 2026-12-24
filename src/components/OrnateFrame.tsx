import type { ReactNode } from "react";
import styles from "./OrnateFrame.module.css";

type OrnateFrameProps = {
  children: ReactNode;
  /** `ornate` chỉ dành cho hero, thẻ nổi bật và hộp thoại quan trọng; danh sách dùng `simple`. */
  variant?: "ornate" | "simple";
  className?: string;
};

const CORNERS = ["topLeft", "topRight", "bottomRight", "bottomLeft"] as const;

/** Góc bịt đồng tự vẽ, đối xứng qua đường chéo nên chỉ cần lật để dùng cho cả bốn góc. */
function CornerCap({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 64 64" className={className}>
      <path
        d="M1 1H60C54 4 51 10 44 10C38 11 36 8 31 11C26 15 27 20 22 22C20 27 15 26 11 31C8 36 11 38 10 44C10 51 4 54 1 60Z"
        fill="var(--brass)"
        stroke="var(--ink)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M5 45V5H45M8 33C9 24 16 24 18 18C24 16 24 9 33 8" fill="none" stroke="var(--ink)" strokeOpacity=".6" />
      <circle cx="11.5" cy="11.5" r="3.5" fill="#f0cd84" stroke="var(--ink)" />
      <path d="M24 24 31 27 35 35 27 31Z" fill="var(--brass)" stroke="var(--ink)" strokeLinejoin="round" />
    </svg>
  );
}

export function OrnateFrame({ children, variant = "ornate", className = "" }: OrnateFrameProps) {
  return (
    <div className={`${styles.root} ${styles[variant]} ${className}`}>
      {children}
      {variant === "ornate" &&
        CORNERS.map((corner) => <CornerCap key={corner} className={`${styles.corner} ${styles[corner]}`} />)}
    </div>
  );
}
