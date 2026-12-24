import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { adminDb } from "@/lib/firebase/admin";
import { parseSeed, writeSeed } from "../../scripts/seed-data";

const data = parseSeed(readFileSync("data/courses.csv", "utf8"), readFileSync("data/books.csv", "utf8"));

async function dump(name: string) {
  const snapshot = await adminDb().collection(name).get();
  return Object.fromEntries(
    // updatedAt đổi sau mỗi lần chạy nên không so sánh
    snapshot.docs.map((doc) => [doc.id, { ...doc.data(), updatedAt: null } as Record<string, unknown>]),
  );
}

describe("writeSeed", () => {
  it("chạy lại không tạo trùng, không mất dữ liệu phát sinh sau lần đầu", async () => {
    const db = adminDb();
    await writeSeed(db, data);
    const [courses, books] = [await dump("courses"), await dump("books")];
    expect(Object.keys(courses)).toHaveLength(12);
    expect(Object.keys(books)).toHaveLength(20);
    expect(courses.KT01?.bookIds).toHaveLength(3);

    await writeSeed(db, data);
    expect(await dump("courses")).toEqual(courses);
    expect(await dump("books")).toEqual(books);

    const book = data.books[0]!;
    await db.collection("books").doc(book.id).update({ recentPrices: [40000] });
    await db.collection("courses").doc("KT01").update({ bookIds: ["admin-them", ...(courses.KT01?.bookIds as string[])] });
    // Đổi môn của sách trong CSV thì môn cũ không còn trỏ tới sách
    await writeSeed(db, { ...data, books: data.books.map((item) => (item.id === book.id ? { ...item, courseCodes: ["KT02"] } : item)) });

    const after = await dump("courses");
    expect((await dump("books"))[book.id]).toMatchObject({ recentPrices: [40000], courseCodes: ["KT02"] });
    expect(after.KT01?.bookIds).toContain("admin-them");
    expect(after.KT01?.bookIds).not.toContain(book.id);
    expect(after.KT02?.bookIds).toContain(book.id);
  });
});
