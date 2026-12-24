import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col justify-center gap-6 px-5 py-16">
      <h1 className="title-page">
        Không tìm thấy <em>trang này</em>
      </h1>
      <p>
        <Link href="/" className="inline-flex min-h-11 items-center text-xl font-extrabold text-brass underline underline-offset-4">
          Về trang chủ
        </Link>
      </p>
    </main>
  );
}
