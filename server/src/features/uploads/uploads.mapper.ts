import type { DocumentSnapshot } from "firebase-admin/firestore";
import type { UploadRecord } from "./uploads.types.js";

export const mapUploadSnapshot = (doc: DocumentSnapshot): UploadRecord | null => {
  if (!doc.exists) {
    return null;
  }

  const data = doc.data() as Omit<UploadRecord, "id">;
  return {
    id: doc.id,
    ...data
  };
};
