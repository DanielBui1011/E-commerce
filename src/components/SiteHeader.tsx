import Link from "next/link";
import { getCurrentUser } from "@/server/auth";

const linkClass = "inline-flex min-h-11 min-w-11 items-center font-extrabold text-brass underline-offset-4 hover:underline";

export async function SiteHeader() {
  const user = await getCurrentUser();
  return (
    <header className="border-b border-brass bg-leather">
      <nav aria-label="Điều hướng chính" className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-1">
        <Link href="/" className={linkClass}>
          Chợ giáo trình cũ
        </Link>
        <Link href={user ? "/ho-so" : "/dang-nhap"} className={linkClass}>
          {user ? "Hồ sơ" : "Đăng nhập"}
        </Link>
      </nav>
    </header>
  );
}
