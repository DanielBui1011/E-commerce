import { z } from "zod";

/** Đưa các cách viết như "+84 912.345.678" về dạng 0912345678. */
export function normalizePhone(raw: string): string {
  return raw.replace(/[\s.()-]/g, "").replace(/^(\+84|84(?=\d{9}$))0?/, "0");
}

const mobileNumber = z
  .string()
  .max(30, "Số quá dài.")
  .transform(normalizePhone)
  .refine((value) => value === "" || /^0[35789]\d{8}$/.test(value), "Nhập số di động Việt Nam gồm 10 chữ số, ví dụ 0912 345 678.");

export const profileSchema = z
  .object({
    cohort: z
      .string()
      .trim()
      .toUpperCase()
      .refine((value) => value === "" || /^K\d{2,3}$/.test(value), "Ghi khóa theo dạng K63."),
    phone: mobileNumber,
    zalo: mobileNumber,
  })
  .refine((value) => value.phone !== "" || value.zalo !== "", {
    path: ["phone"],
    message: "Cần ít nhất một số điện thoại hoặc Zalo để hẹn gặp.",
  });

export type ProfileInput = z.input<typeof profileSchema>;
export type Profile = z.output<typeof profileSchema>;
