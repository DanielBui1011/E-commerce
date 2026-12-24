import { SiteHeader } from "@/components/SiteHeader";

// Trang tạm để kiểm tra deploy. Kệ sách theo docs/DESIGN.md mục 5 làm ở giai đoạn 3.
export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-5xl flex-col justify-center gap-6 px-5 py-24">
        <h1 className="title-page">
          Chợ giáo trình cũ <em>FTU</em>
        </h1>
        <p className="max-w-prose text-xl">Phiên chợ đang được dựng. Bạn quay lại sau nhé.</p>
      </main>
    </>
  );
}
