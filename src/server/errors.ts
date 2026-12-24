import "server-only";

import type { ActionResult, ErrorCode } from "@/lib/result";

const MESSAGES: Record<ErrorCode, string> = {
  UNAUTHENTICATED: "Bạn cần đăng nhập để tiếp tục.",
  ACCOUNT_LOCKED: "Tài khoản của bạn đang bị khóa. Liên hệ ban quản trị để được hỗ trợ.",
  FORBIDDEN: "Bạn không có quyền làm việc này.",
  EMAIL_NOT_ALLOWED: "Email này không thuộc trường. Hãy đăng nhập bằng email sinh viên.",
  INVALID_INPUT: "Thông tin chưa hợp lệ. Kiểm tra lại rồi gửi lần nữa.",
  INTERNAL: "Hệ thống đang gặp lỗi. Thử lại sau ít phút.",
};

/** Lỗi nghiệp vụ có thể hiển thị cho người dùng. */
export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string = MESSAGES[code],
  ) {
    super(message);
    this.name = "AppError";
  }
}

/** Bọc thân Server Action. Lỗi ngoài dự kiến chỉ ghi log, không lộ chi tiết ra client. */
export async function runAction<T>(work: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await work() };
  } catch (error) {
    if (error instanceof AppError) return { ok: false, code: error.code, message: error.message };
    console.error(error);
    return { ok: false, code: "INTERNAL", message: MESSAGES.INTERNAL };
  }
}
