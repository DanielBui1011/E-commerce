import { initializeApp, type App } from "firebase-admin/app";

export const EMULATOR_PROJECT = "demo-cho-giao-trinh";

const EMULATOR_HOSTS = {
  FIRESTORE_EMULATOR_HOST: "127.0.0.1:8080",
  FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099",
} as const;

/**
 * Chọn nơi ghi dữ liệu. Không có `project` thì luôn là Emulator, kể cả khi máy
 * đang có sẵn GOOGLE_CLOUD_PROJECT hay Application Default Credentials.
 */
export function resolveTarget(project: string | undefined, env: Record<string, string | undefined>): string {
  if (project === undefined) {
    for (const [name, host] of Object.entries(EMULATOR_HOSTS)) env[name] ||= host;
    return EMULATOR_PROJECT;
  }
  if (!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(project) || project.startsWith("demo-")) {
    throw new Error(`--project "${project}" không phải ID của một project thật.`);
  }
  // Nếu còn biến Emulator, SDK sẽ âm thầm ghi vào Emulator dù người chạy muốn ghi vào project thật
  const conflicts = Object.keys(EMULATOR_HOSTS).filter((name) => env[name]);
  if (conflicts.length > 0) {
    throw new Error(`Đang có --project nhưng vẫn đặt biến Emulator: ${conflicts.join(", ")}. Bỏ một trong hai.`);
  }
  return project;
}

export function connect(project: string | undefined): App {
  const projectId = resolveTarget(project, process.env);
  console.log(project === undefined ? "Ghi vào Emulator." : `GHI VÀO PROJECT THẬT: ${projectId}`);
  return initializeApp({ projectId });
}

export function fail(error: unknown): void {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
