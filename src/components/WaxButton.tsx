import type { ComponentProps } from "react";
import styles from "./WaxButton.module.css";

type WaxButtonProps = ComponentProps<"button"> & {
  /** `wax` chỉ dành cho hành động chính của màn hình; hành động phụ dùng `leather`. */
  variant?: "wax" | "leather";
  /** Đang gửi: khóa nút và đổi chữ để không bấm hai lần. */
  pending?: boolean;
  pendingLabel?: string;
};

export function WaxButton({
  variant = "wax",
  pending = false,
  pendingLabel = "Đang xử lý…",
  type = "button",
  disabled,
  className = "",
  children,
  ...rest
}: WaxButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={`${styles.button} ${styles[variant]} ${className}`}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
