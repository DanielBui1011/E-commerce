import { describe, expect, it } from "vitest";
import { normalizePhone, profileSchema } from "@/lib/schemas/profile";

describe("normalizePhone", () => {
  it.each(["0912345678", "0912 345 678", "0912.345.678", "+84912345678", "+84 (0) 912-345-678", "84912345678"])("%s", (raw) => {
    expect(normalizePhone(raw)).toBe("0912345678");
  });
});

describe("profileSchema", () => {
  it("chuẩn hóa khóa và số điện thoại", () => {
    expect(profileSchema.parse({ cohort: " k63 ", phone: "+84 912 345 678", zalo: "" })).toEqual({
      cohort: "K63",
      phone: "0912345678",
      zalo: "",
    });
  });

  it("chấp nhận chỉ có Zalo, từ chối khi không có số nào", () => {
    expect(profileSchema.safeParse({ cohort: "", phone: "", zalo: "0912345678" }).success).toBe(true);
    expect(profileSchema.safeParse({ cohort: "", phone: " ", zalo: "" }).success).toBe(false);
  });

  it.each(["091234567", "09123456789", "0212345678", "abc", "<script>"])("từ chối số %s", (phone) => {
    expect(profileSchema.safeParse({ cohort: "", phone, zalo: "" }).success).toBe(false);
  });
});
