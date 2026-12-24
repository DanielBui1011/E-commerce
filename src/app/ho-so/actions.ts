"use server";

import { revalidatePath } from "next/cache";
import type { ProfileInput } from "@/lib/schemas/profile";
import type { ActionResult } from "@/lib/result";
import { runAction } from "@/server/errors";
import { updateMyProfile } from "@/server/profile";

export async function saveProfile(input: ProfileInput): Promise<ActionResult> {
  return runAction(async () => {
    await updateMyProfile(input);
    revalidatePath("/ho-so");
    return null;
  });
}
