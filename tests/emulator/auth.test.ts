import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { signIn, signOut } from "@/app/dang-nhap/actions";
import { saveProfile } from "@/app/ho-so/actions";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { getCurrentUser, requireAdmin, requireUser, SESSION_COOKIE } from "@/server/auth";
import { getMyContact } from "@/server/profile";
import { setAdminClaim } from "../../scripts/admin-claim";
import { googleSignIn } from "./helpers";

const jar = vi.hoisted(() => new Map<string, { value: string; options?: Record<string, unknown> }>());

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => jar.get(name),
    set: (name: string, value: string, options: Record<string, unknown>) => jar.set(name, { value, options }),
    delete: (name: string) => jar.delete(name),
  }),
}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));

const VALID = { cohort: "K63", phone: "0912 345 678", zalo: "" };
const userDoc = (uid: string) => adminDb().collection("users").doc(uid);
const contactDoc = (uid: string) => adminDb().collection("contacts").doc(uid);

/** Thời điểm thu hồi token chỉ chính xác tới giây. */
const nextSecond = () => new Promise((resolve) => setTimeout(resolve, 1100));

beforeEach(() => jar.clear());
afterEach(() => vi.unstubAllEnvs());

describe("đăng nhập", () => {
  it("tạo hồ sơ và cookie httpOnly, sameSite lax", async () => {
    const { uid, idToken } = await googleSignIn();
    expect(await signIn(idToken)).toEqual({ ok: true, data: null });

    expect(jar.get(SESSION_COOKIE)?.options).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/" });
    expect(await requireUser()).toMatchObject({ uid, displayName: "Nguyễn Thưởng", isAdmin: false });
    const profile = (await userDoc(uid).get()).data();
    expect(profile).toMatchObject({ cohort: "", ratingSum: 0, ratingCount: 0, isLocked: false });
    // Hồ sơ là dữ liệu hiển thị công khai, không được chứa email
    expect(JSON.stringify(profile)).not.toContain("@");
  });

  it("cookie có cờ secure trên production", async () => {
    const { idToken } = await googleSignIn();
    vi.stubEnv("NODE_ENV", "production");
    await signIn(idToken);
    expect(jar.get(SESSION_COOKIE)?.options).toMatchObject({ secure: true });
  });

  it("đăng nhập lại không ghi đè hồ sơ", async () => {
    const first = await googleSignIn();
    await signIn(first.idToken);
    await userDoc(first.uid).update({ cohort: "K60", ratingSum: 9 });
    await signIn((await googleSignIn({ email: first.email })).idToken);
    expect((await userDoc(first.uid).get()).data()).toMatchObject({ cohort: "K60", ratingSum: 9 });
  });

  it("từ chối token sai và token của lần đăng nhập đã lâu", async () => {
    expect(await signIn("khong-phai-token")).toMatchObject({ ok: false, code: "UNAUTHENTICATED" });
    expect(await signIn({} as string)).toMatchObject({ ok: false, code: "INVALID_INPUT" });

    const { idToken } = await googleSignIn();
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 6 * 60 * 1000 });
    try {
      expect(await signIn(idToken)).toMatchObject({ ok: false, code: "UNAUTHENTICATED" });
    } finally {
      vi.useRealTimers();
    }
    expect(jar.size).toBe(0);
  });

  it("ALLOWED_EMAIL_DOMAINS chặn email ngoài trường, email giả đuôi và email chưa xác minh", async () => {
    vi.stubEnv("ALLOWED_EMAIL_DOMAINS", "ftu.edu.vn, @sv.ftu.edu.vn");
    for (const options of [
      { email: "a@gmail.com" },
      { email: "a@evilftu.edu.vn" },
      { email: "a@ftu.edu.vn.evil.com" },
      { email: "chua-xac-minh@ftu.edu.vn", verified: false },
    ]) {
      const { uid, idToken } = await googleSignIn(options);
      expect(await signIn(idToken)).toMatchObject({ ok: false, code: "EMAIL_NOT_ALLOWED" });
      expect((await userDoc(uid).get()).exists).toBe(false);
    }
    expect(jar.size).toBe(0);
    expect((await signIn((await googleSignIn({ email: "B@SV.ftu.edu.vn" })).idToken)).ok).toBe(true);
  });

  it("đăng xuất xóa cookie", async () => {
    await signIn((await googleSignIn()).idToken);
    expect((await signOut()).ok).toBe(true);
    await expect(requireUser()).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
  });
});

describe("requireUser", () => {
  it("từ chối khi không có cookie, cookie giả hoặc phiên bị thu hồi", async () => {
    await expect(requireUser()).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
    jar.set(SESSION_COOKIE, { value: "gia-mao" });
    await expect(requireUser()).rejects.toMatchObject({ code: "UNAUTHENTICATED" });

    const { uid, idToken } = await googleSignIn();
    await signIn(idToken);
    await nextSecond();
    await adminAuth().revokeRefreshTokens(uid);
    await expect(requireUser()).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
  });

  it("không nhận ID token thay cho session cookie", async () => {
    const { idToken } = await googleSignIn();
    await signIn(idToken);
    jar.set(SESSION_COOKIE, { value: idToken });
    await expect(requireUser()).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
  });
});

describe("hồ sơ và liên hệ", () => {
  it("lưu liên hệ ở contacts, không chép sang users", async () => {
    const { uid, idToken } = await googleSignIn();
    await signIn(idToken);
    expect((await saveProfile(VALID)).ok).toBe(true);
    expect(await getMyContact()).toEqual({ phone: "0912345678", zalo: "" });
    const profile = (await userDoc(uid).get()).data();
    expect(profile).toMatchObject({ cohort: "K63" });
    expect(profile).not.toHaveProperty("phone");
  });

  it("bỏ qua uid và trường lạ do client gửi", async () => {
    const victim = await googleSignIn();
    await signIn(victim.idToken);
    const { uid, idToken } = await googleSignIn();
    await signIn(idToken);
    await saveProfile({ ...VALID, uid: victim.uid, isLocked: true, ratingSum: 99 } as typeof VALID);
    expect((await contactDoc(victim.uid).get()).exists).toBe(false);
    expect((await userDoc(uid).get()).data()).toMatchObject({ isLocked: false, ratingSum: 0 });
  });

  it("từ chối khi chưa đăng nhập hoặc dữ liệu sai", async () => {
    expect(await saveProfile(VALID)).toMatchObject({ ok: false, code: "UNAUTHENTICATED" });
    await signIn((await googleSignIn()).idToken);
    expect(await saveProfile({ ...VALID, phone: "123" })).toMatchObject({ ok: false, code: "INVALID_INPUT" });
  });
});

describe("tài khoản bị khóa", () => {
  it("phiên đang mở không ghi được gì, kể cả khi token chưa bị thu hồi", async () => {
    const { uid, idToken } = await googleSignIn();
    await signIn(idToken);
    await userDoc(uid).update({ isLocked: true });
    const before = (await userDoc(uid).get()).data();

    expect(await saveProfile(VALID)).toMatchObject({ ok: false, code: "ACCOUNT_LOCKED" });
    expect((await userDoc(uid).get()).data()).toEqual(before);
    expect((await contactDoc(uid).get()).exists).toBe(false);
    expect(await getCurrentUser()).toBeNull();
  });

  it("đăng nhập lại cũng bị từ chối và không có cookie", async () => {
    const { uid, idToken, email } = await googleSignIn();
    await signIn(idToken);
    await userDoc(uid).update({ isLocked: true });
    jar.clear();
    expect(await signIn((await googleSignIn({ email })).idToken)).toMatchObject({ ok: false, code: "ACCOUNT_LOCKED" });
    expect(jar.size).toBe(0);
  });

  it("admin bị khóa cũng mất quyền", async () => {
    const { uid, email, idToken } = await googleSignIn();
    await setAdminClaim(adminAuth(), email, true);
    await signIn(idToken);
    await signIn((await googleSignIn({ email })).idToken);
    await userDoc(uid).update({ isLocked: true });
    await expect(requireAdmin()).rejects.toMatchObject({ code: "ACCOUNT_LOCKED" });
  });

  it("hồ sơ thiếu trường isLocked bị coi là khóa", async () => {
    const { uid, idToken } = await googleSignIn();
    await signIn(idToken);
    await userDoc(uid).set({ displayName: "Thiếu trường" });
    await expect(requireUser()).rejects.toMatchObject({ code: "ACCOUNT_LOCKED" });
  });
});

describe("requireAdmin", () => {
  it("chỉ nhận custom claim, không nhận trường trong document", async () => {
    const { uid, idToken } = await googleSignIn();
    await signIn(idToken);
    await userDoc(uid).update({ admin: true, isAdmin: true });
    await expect(requireAdmin()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("có quyền sau khi gán và đăng nhập lại, mất quyền ngay khi bị gỡ", async () => {
    const { uid, email, idToken } = await googleSignIn();
    await signIn(idToken);
    await adminAuth().setCustomUserClaims(uid, { khac: 1 });
    await setAdminClaim(adminAuth(), email, true);
    await nextSecond();

    await signIn((await googleSignIn({ email })).idToken);
    expect(await requireAdmin()).toMatchObject({ uid, isAdmin: true });

    await nextSecond();
    await setAdminClaim(adminAuth(), email, false);
    await expect(requireAdmin()).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
    expect((await adminAuth().getUser(uid)).customClaims).toEqual({ khac: 1 });
  });
});
