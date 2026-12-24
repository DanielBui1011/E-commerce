"use client";

import { FirebaseError } from "firebase/app";
import { GoogleAuthProvider, signInWithPopup, signOut as signOutClient } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { WaxButton } from "@/components/WaxButton";
import { getFirebaseClient } from "@/lib/firebase/client";
import { signIn } from "./actions";

function messageFor(error: unknown): string {
  switch (error instanceof FirebaseError ? error.code : "") {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Bạn đã đóng cửa sổ đăng nhập. Bấm nút để thử lại.";
    case "auth/popup-blocked":
      return "Trình duyệt đã chặn cửa sổ đăng nhập. Cho phép cửa sổ bật lên rồi thử lại.";
    case "auth/network-request-failed":
      return "Không kết nối được. Kiểm tra mạng rồi thử lại.";
    default:
      return "Chưa đăng nhập được. Thử lại sau ít phút.";
  }
}

export function GoogleSignIn() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleClick() {
    setPending(true);
    setError("");
    try {
      const { auth } = getFirebaseClient();
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const { user } = await signInWithPopup(auth, provider);
      const result = await signIn(await user.getIdToken());
      if (result.ok) {
        router.replace("/ho-so");
        router.refresh();
        return;
      }
      // Server từ chối thì trình duyệt cũng không được giữ trạng thái đăng nhập
      await signOutClient(auth);
      setError(result.message);
    } catch (cause) {
      setError(messageFor(cause));
    }
    setPending(false);
  }

  return (
    <div className="flex flex-col gap-4">
      <WaxButton pending={pending} pendingLabel="Đang đăng nhập…" onClick={handleClick}>
        Đăng nhập bằng Google
      </WaxButton>
      <p role="alert" className="font-extrabold text-wax empty:hidden">
        {error}
      </p>
    </div>
  );
}
