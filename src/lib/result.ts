export type ErrorCode =
  | "UNAUTHENTICATED"
  | "ACCOUNT_LOCKED"
  | "FORBIDDEN"
  | "EMAIL_NOT_ALLOWED"
  | "INVALID_INPUT"
  | "INTERNAL";

/** Kết quả chung của mọi hàm server, xem docs/BACKEND.md mục 4. */
export type ActionResult<T = null> = { ok: true; data: T } | { ok: false; code: ErrorCode; message: string };
