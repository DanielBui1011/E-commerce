import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // "server-only" cố ý ném lỗi ngoài Next.js, nên thay bằng module rỗng khi test
      "server-only": fileURLToPath(new URL("./tests/empty.ts", import.meta.url)),
    },
  },
  test: {
    projects: [
      { extends: true, test: { name: "unit", include: ["tests/*.test.{ts,tsx}"] } },
      // Cần Firebase Emulator: chạy bằng `npm run test:emulator`
      { extends: true, test: { name: "emulator", include: ["tests/emulator/*.test.ts"], testTimeout: 20_000, hookTimeout: 20_000 } },
    ],
  },
});
