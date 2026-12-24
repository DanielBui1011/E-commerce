/**
 * Nạp môn và sách từ data/*.csv.
 *
 *   npm run seed                              ghi vào Emulator đang chạy
 *   npm run seed -- --project <PROJECT_ID>    ghi vào project thật (cần: gcloud auth application-default login)
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { getFirestore } from "firebase-admin/firestore";
import { parseSeed, writeSeed } from "./seed-data";
import { connect, fail } from "./target";

const readData = (name: string) => readFileSync(fileURLToPath(new URL(`../data/${name}`, import.meta.url)), "utf8");

async function main() {
  const { values } = parseArgs({ options: { project: { type: "string" } } });
  const data = parseSeed(readData("courses.csv"), readData("books.csv"));
  await writeSeed(getFirestore(connect(values.project)), data);
  console.log(`Xong: ${data.courses.length} môn, ${data.books.length} sách.`);
}

main().catch(fail);
