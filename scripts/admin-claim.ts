import type { Auth } from "firebase-admin/auth";

/** Gán hoặc gỡ quyền admin, giữ nguyên các claim khác, rồi buộc đăng nhập lại để quyền mới có hiệu lực ngay. */
export async function setAdminClaim(auth: Auth, email: string, isAdmin: boolean): Promise<string> {
  const user = await auth.getUserByEmail(email);
  const claims = { ...user.customClaims };
  if (isAdmin) claims.admin = true;
  else delete claims.admin;
  await auth.setCustomUserClaims(user.uid, claims);
  // Session cookie chép claim lúc đăng nhập, nên phải thu hồi thì admin bị gỡ mới mất quyền
  await auth.revokeRefreshTokens(user.uid);
  return user.uid;
}
