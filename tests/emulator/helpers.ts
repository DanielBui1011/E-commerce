import { randomUUID } from "node:crypto";

export const PROJECT = process.env.GCLOUD_PROJECT ?? "";

export type GoogleSignIn = { uid: string; idToken: string; email: string };

/** Đăng nhập Google giả lập qua REST của Auth Emulator. */
export async function googleSignIn(options: { email?: string; name?: string; verified?: boolean } = {}): Promise<GoogleSignIn> {
  const email = options.email ?? `${randomUUID()}@example.com`;
  const claims = { sub: email, email, email_verified: options.verified ?? true, name: options.name ?? "Nguyễn Thưởng" };
  const response = await fetch(
    `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=demo`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        postBody: new URLSearchParams({ id_token: JSON.stringify(claims), providerId: "google.com" }).toString(),
        requestUri: "http://localhost",
        returnSecureToken: true,
      }),
    },
  );
  if (!response.ok) throw new Error(await response.text());
  const body = (await response.json()) as { localId: string; idToken: string };
  return { uid: body.localId, idToken: body.idToken, email };
}
