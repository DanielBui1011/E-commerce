import { createHash } from "node:crypto";
import { parse } from "csv-parse/sync";
import { FieldValue, type DocumentReference, type Firestore } from "firebase-admin/firestore";
import { z } from "zod";

/** Gộp khoảng trắng và chuẩn hóa dấu tiếng Việt, để cùng một tên sách luôn ra cùng một ID. */
const text = z
  .string()
  .transform((value) => value.normalize("NFC").replace(/\s+/g, " ").trim())
  .refine((value) => value !== "", "không được để trống");

const code = z.string().regex(/^[A-Z0-9][A-Z0-9._-]*$/, "mã môn chỉ gồm chữ hoa, số và . _ -");

const digits = z.string().regex(/^\d+$/, "phải là số nguyên, không có dấu phân cách").transform(Number);

const courseRow = z.object({ code, name: text, faculty: text });

const bookRow = z.object({
  title: text,
  author: text,
  year: digits.refine((value) => value >= 1900 && value <= 2100, "năm không hợp lệ"),
  coverPrice: digits.refine((value) => value > 0, "giá phải lớn hơn 0"),
  courseCodes: z
    .string()
    .transform((value) => [...new Set(value.split(";").map((part) => part.trim()).filter(Boolean))])
    .pipe(z.array(code).min(1, "cần ít nhất một mã môn")),
});

export type Course = z.output<typeof courseRow>;
export type Book = z.output<typeof bookRow> & { id: string };
export type SeedData = { courses: Course[]; books: Book[] };

export function bookId(book: { title: string; author: string; year: number }): string {
  return createHash("sha256").update(JSON.stringify([book.title, book.author, book.year])).digest("hex").slice(0, 20);
}

function parseRows<T>(file: string, csv: string, schema: z.ZodType<T>, errors: string[]): { line: number; row: T }[] {
  const records = parse(csv, { bom: true, columns: true, trim: true, skip_empty_lines: true, info: true }) as unknown as {
    info: { lines: number };
    record: unknown;
  }[];
  if (records.length === 0) errors.push(`${file}: không có dòng dữ liệu nào`);
  return records.flatMap(({ info, record }) => {
    const result = schema.safeParse(record);
    if (result.success) return [{ line: info.lines, row: result.data }];
    for (const issue of result.error.issues) {
      errors.push(`${file} dòng ${info.lines}, cột ${String(issue.path[0])}: ${issue.message}`);
    }
    return [];
  });
}

/** Kiểm tra toàn bộ hai file trước khi ghi. Có lỗi thì ném ra hết một lần, không ghi gì. */
export function parseSeed(coursesCsv: string, booksCsv: string): SeedData {
  const errors: string[] = [];
  const courseRows = parseRows("courses.csv", coursesCsv, courseRow, errors);
  const bookRows = parseRows("books.csv", booksCsv, bookRow, errors);

  const codes = new Set<string>();
  for (const { line, row } of courseRows) {
    if (codes.has(row.code)) errors.push(`courses.csv dòng ${line}: trùng mã môn ${row.code}`);
    codes.add(row.code);
  }

  const ids = new Set<string>();
  const books = bookRows.map(({ line, row }) => {
    const id = bookId(row);
    if (ids.has(id)) errors.push(`books.csv dòng ${line}: trùng sách "${row.title}"`);
    ids.add(id);
    for (const courseCode of row.courseCodes) {
      if (!codes.has(courseCode)) errors.push(`books.csv dòng ${line}: mã môn ${courseCode} không có trong courses.csv`);
    }
    return { id, ...row };
  });

  if (errors.length > 0) throw new Error(`Dữ liệu seed có lỗi, chưa ghi gì:\n- ${errors.join("\n- ")}`);
  return { courses: courseRows.map(({ row }) => row), books };
}

/** Giới hạn của Firestore là 500 thao tác mỗi batch. */
const BATCH_SIZE = 400;

/**
 * Chạy lại nhiều lần cho cùng kết quả. Không xóa document nào, không đụng vào
 * `recentPrices` và những sách được thêm ngoài file CSV.
 */
export async function writeSeed(db: Firestore, { courses, books }: SeedData): Promise<void> {
  const seededIds = new Set(books.map((book) => book.id));
  const courseRefs = courses.map((course) => db.collection("courses").doc(course.code));
  const bookRefs = books.map((book) => db.collection("books").doc(book.id));
  const [oldCourses, oldBooks] = await Promise.all([db.getAll(...courseRefs), db.getAll(...bookRefs)]);

  const now = FieldValue.serverTimestamp();
  const writes: { ref: DocumentReference; data: Record<string, unknown> }[] = [];

  books.forEach(({ title, author, year, coverPrice, courseCodes }, index) => {
    const isNew = !oldBooks[index]?.exists;
    writes.push({
      ref: bookRefs[index]!,
      data: { title, author, year, coverPrice, courseCodes, updatedAt: now, ...(isNew ? { recentPrices: [], createdAt: now } : {}) },
    });
  });

  courses.forEach(({ code: courseCode, ...course }, index) => {
    const old = oldCourses[index];
    const addedElsewhere = ((old?.get("bookIds") ?? []) as string[]).filter((id) => !seededIds.has(id));
    const seeded = books.filter((book) => book.courseCodes.includes(courseCode)).map((book) => book.id);
    writes.push({
      ref: courseRefs[index]!,
      data: { ...course, bookIds: [...addedElsewhere, ...seeded], updatedAt: now, ...(old?.exists ? {} : { createdAt: now }) },
    });
  });

  for (let start = 0; start < writes.length; start += BATCH_SIZE) {
    const batch = db.batch();
    for (const { ref, data } of writes.slice(start, start + BATCH_SIZE)) batch.set(ref, data, { merge: true });
    await batch.commit();
  }
}
