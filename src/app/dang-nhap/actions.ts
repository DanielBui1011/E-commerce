"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/result";
import { endSession, startSession } from "@/server/auth";
import { AppError, runAction } from "@/server/errors";

export async function signIn(idToken: string): Promise<ActionResult> {
  return runAction(async () => {
    const parsed = z.string().min(1).max(8192).safeParse(idToken);
    if (!parsed.success) throw new AppError("INVALID_INPUT");
    await startSession(parsed.data);
    return null;
  });
}

export async function signOut(): Promise<ActionResult> {
  return runAction(async () => {
    await endSession();
    return null;
  });
}
