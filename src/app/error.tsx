"use client";

import { WaxButton } from "@/components/WaxButton";

export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col items-start justify-center gap-6 px-5 py-16">
      <h1 className="title-page">
        Nến vừa tắt <em>mất rồi</em>
      </h1>
      <p className="text-xl">Trang này đang gặp lỗi. Thử tải lại, nếu vẫn lỗi thì quay lại sau ít phút.</p>
      <WaxButton onClick={() => retry()}>Tải lại</WaxButton>
    </main>
  );
}
