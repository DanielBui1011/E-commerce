import { describe, expect, it } from "vitest";
import { assertSafeTarget } from "@/lib/firebase/admin";
import { parseWebConfig } from "@/lib/firebase/config";

const valid = { apiKey: "k", authDomain: "d", projectId: "p", storageBucket: "b", appId: "a" };

describe("parseWebConfig", () => {
  it("đọc được cấu hình hợp lệ và bỏ trường thừa", () => {
    expect(parseWebConfig(JSON.stringify({ ...valid, databaseURL: "" }))).toEqual(valid);
  });

  it("báo rõ khi thiếu, sai JSON hoặc thiếu trường", () => {
    expect(() => parseWebConfig("")).toThrow("Thiếu NEXT_PUBLIC_FIREBASE_CONFIG");
    expect(() => parseWebConfig("{")).toThrow("không phải JSON");
    expect(() => parseWebConfig(JSON.stringify({ ...valid, projectId: undefined }))).toThrow("projectId");
  });
});

describe("assertSafeTarget", () => {
  const emulators = {
    FIRESTORE_EMULATOR_HOST: "127.0.0.1:8080",
    FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099",
    FIREBASE_STORAGE_EMULATOR_HOST: "127.0.0.1:9199",
  };

  it("chặn local chạy khi thiếu một Emulator bất kỳ", () => {
    for (const name of Object.keys(emulators)) {
      expect(() => assertSafeTarget({ ...emulators, NODE_ENV: "development", [name]: undefined })).toThrow(name);
    }
  });

  it("cho chạy khi đủ Emulator hoặc ở production", () => {
    expect(() => assertSafeTarget({ ...emulators, NODE_ENV: "development" })).not.toThrow();
    expect(() => assertSafeTarget({ NODE_ENV: "production" })).not.toThrow();
  });
});
