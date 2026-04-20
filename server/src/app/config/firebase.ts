import admin from "firebase-admin";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { getFirestore } from "firebase-admin/firestore";
import { env } from "./env.js";

if (!admin.apps.length) {
  const serviceAccountPath = resolve(env.FIREBASE_SERVICE_ACCOUNT_PATH);
  const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, "utf8"));

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

export const firestore = getFirestore();
