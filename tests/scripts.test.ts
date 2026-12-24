import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bookId, parseSeed } from "../scripts/seed-data";
import { EMULATOR_PROJECT, resolveTarget } from "../scripts/target";

const COURSES = "code,name,faculty\nKT01,Kinh tế vi mô,Kinh tế\n";
const BOOKS = "title,author,year,coverPrice,courseCodes\n";

describe("resolveTarget", () => {
  it("mặc định là Emulator, kể cả khi máy đang trỏ tới project thật", () => {
    const env: Record<string, string | undefined> = { GOOGLE_CLOUD_PROJECT: "project-that", GCLOUD_PROJECT: "project-that" };
    expect(resolveTarget(undefined, env)).toBe(EMULATOR_PROJECT);
    expect(env.FIRESTORE_EMULATOR_HOST).toBe("127.0.0.1:8080");
    expect(env.FIREBASE_AUTH_EMULATOR_HOST).toBe("127.0.0.1:9099");
  });

  it("chỉ ghi vào project thật khi nêu rõ --project và không còn biến Emulator", () => {
    expect(resolveTarget("cho-giao-trinh-that", {})).toBe("cho-giao-trinh-that");
    expect(() => resolveTarget("cho-giao-trinh-that", { FIRESTORE_EMULATOR_HOST: "x" })).toThrow("FIRESTORE_EMULATOR_HOST");
    expect(() => resolveTarget("", {})).toThrow("--project");
    expect(() => resolveTarget("demo-cho-giao-trinh", {})).toThrow("--project");
  });
});

describe("parseSeed", () => {
  it("đọc được dữ liệu trong data/", () => {
    const data = parseSeed(readFileSync("data/courses.csv", "utf8"), readFileSync("data/books.csv", "utf8"));
    expect(data.courses).toHaveLength(12);
    expect(data.books).toHaveLength(20);
    expect(data.books.find((book) => book.title === "Nhập môn Kinh tế học")?.courseCodes).toEqual(["KT01", "KT02"]);
  });

  it("đọc được file lưu từ Excel: BOM, CRLF, dấu phẩy trong ngoặc kép", () => {
    const { books } = parseSeed(`\uFEFF${COURSES.replaceAll("\n", "\r\n")}`, `\uFEFF${BOOKS}"Vi mô, tập 1",A,2020,50000,KT01\r\n`);
    expect(books[0]?.title).toBe("Vi mô, tập 1");
  });

  it("cùng tên sách nhưng khác cách gõ dấu hoặc thừa khoảng trắng vẫn ra một ID", () => {
    const parseTitle = (title: string) => parseSeed(COURSES, `${BOOKS}${title},A,2020,50000,KT01\n`).books[0]!.id;
    expect(parseTitle("Kinh  tế vi mô".normalize("NFD"))).toBe(parseTitle("Kinh tế vi mô".normalize("NFC")));
    expect(bookId({ title: "a", author: "b", year: 1 })).not.toBe(bookId({ title: "a", author: "b", year: 2 }));
  });

  it("dừng khi mã môn không có trong courses.csv", () => {
    expect(() => parseSeed(COURSES, `${BOOKS}Sách,A,2020,50000,KT01;XX99\n`)).toThrow("dòng 2: mã môn XX99");
  });

  it("dừng khi trùng mã môn, trùng sách hoặc giá sai định dạng", () => {
    const row = "Sách,A,2020,50000,KT01\n";
    expect(() => parseSeed(`${COURSES}KT01,Khác,Kinh tế\n`, BOOKS + row)).toThrow("trùng mã môn KT01");
    expect(() => parseSeed(COURSES, BOOKS + row + row)).toThrow("trùng sách");
    expect(() => parseSeed(COURSES, `${BOOKS}Sách,A,2020,50.000,KT01\n`)).toThrow("cột coverPrice");
  });
});
