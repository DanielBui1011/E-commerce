/**
 * Gán quyền admin cho một tài khoản đã từng đăng nhập.
 *
 *   npm run set-admin -- <email>                           trên Emulator đang chạy
 *   npm run set-admin -- <email> --remove                  gỡ quyền
 *   npm run set-admin -- <email> --project <PROJECT_ID>    trên project thật (cần: gcloud auth application-default login)
 */
import { parseArgs } from "node:util";
import { getAuth } from "firebase-admin/auth";
import { setAdminClaim } from "./admin-claim";
import { connect, fail } from "./target";

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { project: { type: "string" }, remove: { type: "boolean", default: false } },
  });
  const [email, ...rest] = positionals;
  if (!email || rest.length > 0) throw new Error("Cách dùng: npm run set-admin -- <email> [--remove] [--project <PROJECT_ID>]");

  try {
    await setAdminClaim(getAuth(connect(values.project)), email, !values.remove);
  } catch (error) {
    if ((error as { code?: unknown }).code === "auth/user-not-found") {
      throw new Error(`Chưa có tài khoản ${email}. Người này cần đăng nhập web một lần trước.`);
    }
    throw error;
  }
  console.log(`${values.remove ? "Đã gỡ" : "Đã gán"} quyền admin cho ${email}. Người này cần đăng nhập lại.`);
}

main().catch(fail);
