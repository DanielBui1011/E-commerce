import "server-only";

import { getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

const EMULATOR_VARS = [
  "FIRESTORE_EMULATOR_HOST",
  "FIREBASE_AUTH_EMULATOR_HOST",
  "FIREBASE_STORAGE_EMULATOR_HOST",
] as const;

/** Chặn máy dev ghi nhầm vào project thật: ngoài production phải có đủ biến Emulator. */
export function assertSafeTarget(env: Record<string, string | undefined>): void {
  if (env.NODE_ENV === "production") return;
  const missing = EMULATOR_VARS.filter((name) => !env[name]);
  if (missing.length > 0) {
    throw new Error(`Môi trường local phải dùng Firebase Emulator. Thiếu: ${missing.join(", ")}. Xem .env.example.`);
  }
}

function getAdminApp(): App {
  const existing = getApps()[0];
  if (existing) return existing;
  assertSafeTarget(process.env);
  // Không truyền credential: App Hosting và Functions dùng Application Default Credentials.
  return initializeApp();
}

// Admin SDK bỏ qua Security Rules. Hàm gọi phải tự kiểm tra đăng nhập, quyền và tài khoản bị khóa.
export const adminAuth = () => getAuth(getAdminApp());
export const adminDb = () => getFirestore(getAdminApp());
export const adminStorage = () => getStorage(getAdminApp());
