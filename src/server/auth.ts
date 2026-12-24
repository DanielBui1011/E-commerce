import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import type { DecodedIdToken } from "firebase-admin/auth";
import { cookies } from "next/headers";
import { cache } from "react";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { AppError } from "./errors";

export const SESSION_COOKIE = "__session";
const SESSION_SECONDS = 7 * 24 * 60 * 60;
/** Chỉ đổi ID token lấy session khi người dùng vừa đăng nhập, để token cũ bị lộ không dùng được. */
const MAX_SIGN_IN_AGE_SECONDS = 5 * 60;

export type CurrentUser = {
  uid: string;
  isAdmin: boolean;
  displayName: string;
  photoURL: string;
  cohort: string;
};

/** Token hỏng, hết hạn hay bị thu hồi nghĩa là chưa đăng nhập. Lỗi khác (mạng, cấu hình) phải được báo ra. */
const INVALID_TOKEN_CODES = new Set([
  "auth/argument-error",
  "auth/id-token-expired",
  "auth/id-token-revoked",
  "auth/session-cookie-expired",
  "auth/session-cookie-revoked",
  "auth/user-disabled",
  "auth/user-not-found",
]);

async function verified(token: Promise<DecodedIdToken>): Promise<DecodedIdToken> {
  try {
    return await token;
  } catch (error) {
    const code = (error as { code?: unknown } | null)?.code;
    if (typeof code === "string" && INVALID_TOKEN_CODES.has(code)) throw new AppError("UNAUTHENTICATED");
    throw error;
  }
}

/** Danh sách tên miền email được phép. Rỗng nghĩa là không giới hạn. */
export function allowedEmailDomains(raw: string | undefined = process.env.ALLOWED_EMAIL_DOMAINS): string[] {
  return (raw ?? "")
    .split(",")
    .map((domain) => domain.trim().toLowerCase().replace(/^@/, ""))
    .filter(Boolean);
}

function assertEmailAllowed(token: DecodedIdToken): void {
  const domains = allowedEmailDomains();
  if (domains.length === 0) return;
  const domain = token.email?.toLowerCase().split("@").at(-1);
  if (!token.email_verified || !domain || !domains.includes(domain)) throw new AppError("EMAIL_NOT_ALLOWED");
}

/** Đổi ID token lấy session cookie. Lần đầu đăng nhập thì tạo hồ sơ. */
export async function startSession(idToken: string): Promise<void> {
  const token = await verified(adminAuth().verifyIdToken(idToken, true));
  if (Date.now() / 1000 - token.auth_time > MAX_SIGN_IN_AGE_SECONDS) throw new AppError("UNAUTHENTICATED");
  assertEmailAllowed(token);

  const db = adminDb();
  const ref = db.collection("users").doc(token.uid);
  await db.runTransaction(async (tx) => {
    const snapshot = await tx.get(ref);
    if (snapshot.exists) {
      if (snapshot.get("isLocked") !== false) throw new AppError("ACCOUNT_LOCKED");
      return;
    }
    tx.create(ref, {
      displayName: typeof token.name === "string" && token.name.trim() ? token.name.trim() : "Sinh viên FTU",
      photoURL: token.picture ?? "",
      cohort: "",
      ratingSum: 0,
      ratingCount: 0,
      isLocked: false,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  });

  const cookie = await adminAuth().createSessionCookie(idToken, { expiresIn: SESSION_SECONDS * 1000 });
  (await cookies()).set(SESSION_COOKIE, cookie, {
    httpOnly: true,
    // Safari không nhận cookie secure trên http://localhost
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

/**
 * Gọi đầu tiên trong mọi hàm server cần đăng nhập.
 * Ném AppError nếu chưa đăng nhập, phiên bị thu hồi hoặc tài khoản bị khóa.
 */
export async function requireUser(): Promise<CurrentUser> {
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!cookie) throw new AppError("UNAUTHENTICATED");

  const token = await verified(adminAuth().verifySessionCookie(cookie, true));
  const snapshot = await adminDb().collection("users").doc(token.uid).get();
  if (!snapshot.exists) throw new AppError("UNAUTHENTICATED");
  // So với false để hồ sơ thiếu trường bị coi là khóa, không phải được phép
  if (snapshot.get("isLocked") !== false) throw new AppError("ACCOUNT_LOCKED");

  return {
    uid: token.uid,
    isAdmin: token.admin === true,
    displayName: snapshot.get("displayName"),
    photoURL: snapshot.get("photoURL"),
    cohort: snapshot.get("cohort"),
  };
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (!user.isAdmin) throw new AppError("FORBIDDEN");
  return user;
}

/** Dùng để hiển thị trang: trả về null thay vì ném lỗi, và chỉ xác minh một lần mỗi lượt render. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  try {
    return await requireUser();
  } catch (error) {
    if (error instanceof AppError) return null;
    throw error;
  }
});
