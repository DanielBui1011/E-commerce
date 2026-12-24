import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from "firebase/firestore";
import { deleteObject, getBytes, listAll, ref, updateMetadata, uploadBytes } from "firebase/storage";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PROJECT } from "./helpers";

let env: RulesTestEnvironment;
const an = `an-${randomUUID()}`;
const binh = `binh-${randomUUID()}`;

/** Mọi collection ở docs/BACKEND.md mục 2, trừ notifications. */
const PRIVATE = ["users", "contacts", "courses", "books", "listings", "wants", "orders", "reviews", "reports", "boosts"];

beforeAll(async () => {
  env = await initializeTestEnvironment({
    // Project riêng để dữ liệu mẫu không lẫn vào test seed
    projectId: `${PROJECT}-rules`,
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
    storage: { rules: readFileSync("storage.rules", "utf8") },
  });
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await Promise.all([
      setDoc(doc(db, "notifications", an), { userId: an, isRead: false }),
      setDoc(doc(db, "notifications", binh), { userId: binh, isRead: false }),
      ...PRIVATE.map((name) => setDoc(doc(db, name, an), { userId: an, buyerId: an, sellerId: an })),
    ]);
  });
});
afterAll(() => env?.cleanup());

const dbAs = (uid: string | null) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();
const storageAs = (uid: string | null) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).storage();

describe("firestore.rules", () => {
  it("chỉ đọc được thông báo của chính mình", async () => {
    await assertSucceeds(getDoc(doc(dbAs(an), "notifications", an)));
    await assertFails(getDoc(doc(dbAs(an), "notifications", binh)));
    await assertFails(getDoc(doc(dbAs(null), "notifications", an)));
  });

  it("truy vấn thông báo phải lọc theo userId của mình", async () => {
    const all = collection(dbAs(an), "notifications");
    const mine = await assertSucceeds(getDocs(query(all, where("userId", "==", an))));
    expect(mine.size).toBe(1);
    await assertFails(getDocs(all));
    await assertFails(getDocs(query(all, where("userId", "==", binh))));
  });

  it("không ghi được thông báo, kể cả của mình", async () => {
    const db = dbAs(an);
    await assertFails(addDoc(collection(db, "notifications"), { userId: an }));
    await assertFails(updateDoc(doc(db, "notifications", an), { isRead: true }));
    await assertFails(deleteDoc(doc(db, "notifications", an)));
  });

  it.each(PRIVATE)("%s: client không đọc, không ghi được, kể cả document của mình", async (name) => {
    const db = dbAs(an);
    await assertFails(getDoc(doc(db, name, an)));
    await assertFails(getDocs(collection(db, name)));
    await assertFails(setDoc(doc(db, name, an), { userId: an }));
    await assertFails(setDoc(doc(db, name, randomUUID()), { userId: an }));
  });
});

describe("storage.rules", () => {
  const image = new Uint8Array(16);
  const jpeg = { contentType: "image/jpeg" };
  const path = (uid: string) => `listing-images/${uid}/${randomUUID()}.jpg`;

  it("chỉ tải ảnh được vào thư mục của mình, ai cũng xem được", async () => {
    const mine = path(an);
    await assertSucceeds(uploadBytes(ref(storageAs(an), mine), image, jpeg));
    await assertSucceeds(getBytes(ref(storageAs(null), mine)));
    await assertFails(uploadBytes(ref(storageAs(an), path(binh)), image, jpeg));
    await assertFails(uploadBytes(ref(storageAs(null), path(an)), image, jpeg));
    await assertFails(uploadBytes(ref(storageAs(an), `khac/${an}/a.jpg`), image, jpeg));
  });

  it("từ chối file không phải ảnh và file từ 5 MB", async () => {
    await assertFails(uploadBytes(ref(storageAs(an), path(an)), image, { contentType: "application/pdf" }));
    await assertFails(uploadBytes(ref(storageAs(an), path(an)), image, { contentType: "image/svg+xml" }));
    await assertFails(uploadBytes(ref(storageAs(an), path(an)), new Uint8Array(5 * 1024 * 1024), jpeg));
  });

  it("không sửa metadata, xóa hay liệt kê được", async () => {
    const mine = ref(storageAs(an), path(an));
    await assertSucceeds(uploadBytes(mine, image, jpeg));
    await assertFails(updateMetadata(mine, { contentType: "image/png" }));
    await assertFails(deleteObject(mine));
    await assertFails(listAll(ref(storageAs(an), `listing-images/${an}`)));
  });
});
