import { z } from "zod";

const webConfigSchema = z.object({
  apiKey: z.string().min(1),
  authDomain: z.string().min(1),
  projectId: z.string().min(1),
  storageBucket: z.string().min(1),
  appId: z.string().min(1),
});

export type FirebaseWebConfig = z.infer<typeof webConfigSchema>;

export function parseWebConfig(raw: string | undefined): FirebaseWebConfig {
  if (!raw) {
    throw new Error("Thiếu NEXT_PUBLIC_FIREBASE_CONFIG. Xem .env.example.");
  }
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    throw new Error("NEXT_PUBLIC_FIREBASE_CONFIG không phải JSON hợp lệ.");
  }
  const result = webConfigSchema.safeParse(json);
  if (!result.success) {
    const fields = result.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(`NEXT_PUBLIC_FIREBASE_CONFIG thiếu hoặc sai: ${fields}`);
  }
  return result.data;
}
