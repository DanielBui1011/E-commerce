import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import { profileSchema } from "@/lib/schemas/profile";
import { requireUser } from "./auth";
import { AppError } from "./errors";

export type Contact = { phone: string; zalo: string };

/** Chỉ đọc liên hệ của chính người đang đăng nhập. */
export async function getMyContact(): Promise<Contact> {
  const user = await requireUser();
  const snapshot = await adminDb().collection("contacts").doc(user.uid).get();
  return { phone: snapshot.get("phone") ?? "", zalo: snapshot.get("zalo") ?? "" };
}

export async function updateMyProfile(input: unknown): Promise<void> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) throw new AppError("INVALID_INPUT");
  const { cohort, phone, zalo } = parsed.data;

  const db = adminDb();
  const userRef = db.collection("users").doc(user.uid);
  const contactRef = db.collection("contacts").doc(user.uid);
  await db.runTransaction(async (tx) => {
    const [profile, contact] = await tx.getAll(userRef, contactRef);
    // Đọc lại trong transaction: tài khoản có thể vừa bị khóa
    if (profile?.get("isLocked") !== false) throw new AppError("ACCOUNT_LOCKED");
    const updatedAt = FieldValue.serverTimestamp();
    tx.update(userRef, { cohort, updatedAt });
    tx.set(contactRef, { phone, zalo, updatedAt, ...(contact?.exists ? {} : { createdAt: updatedAt }) }, { merge: true });
  });
}
