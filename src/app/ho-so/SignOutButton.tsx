"use client";

import { signOut as signOutClient } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/app/dang-nhap/actions";
import { WaxButton } from "@/components/WaxButton";
import { getFirebaseClient } from "@/lib/firebase/client";

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleClick() {
    setPending(true);
    setError("");
    try {
      const result = await signOut();
      if (!result.ok) throw new Error(result.message);
      await signOutClient(getFirebaseClient().auth);
      router.replace("/");
      router.refresh();
    } catch {
      setError("Chưa đăng xuất được. Kiểm tra mạng rồi thử lại.");
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-3">
      <WaxButton variant="leather" pending={pending} pendingLabel="Đang đăng xuất…" onClick={handleClick}>
        Đăng xuất
      </WaxButton>
      <p role="alert" className="font-extrabold text-brass empty:hidden">
        {error}
      </p>
    </div>
  );
}
