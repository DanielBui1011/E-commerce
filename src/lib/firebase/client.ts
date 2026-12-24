"use client";

import { getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";
import { connectStorageEmulator, getStorage, type FirebaseStorage } from "firebase/storage";
import { parseWebConfig } from "./config";

type FirebaseClient = { auth: Auth; db: Firestore; storage: FirebaseStorage };

let client: FirebaseClient | undefined;

/**
 * Chỉ dùng cho đăng nhập, tải ảnh và lắng nghe `notifications` của chính mình.
 * Mọi thao tác Firestore khác đi qua server.
 */
export function getFirebaseClient(): FirebaseClient {
  if (client) return client;

  const app = getApps()[0] ?? initializeApp(parseWebConfig(process.env.NEXT_PUBLIC_FIREBASE_CONFIG));
  const auth = getAuth(app);
  const db = getFirestore(app);
  const storage = getStorage(app);

  if (process.env.NEXT_PUBLIC_USE_EMULATORS === "true") {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
    connectStorageEmulator(storage, "127.0.0.1", 9199);
  }

  client = { auth, db, storage };
  return client;
}
