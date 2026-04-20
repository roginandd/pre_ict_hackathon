import type { DocumentSnapshot } from "firebase-admin/firestore";
import type { User } from "./users.types.js";

export const mapUserSnapshot = (doc: DocumentSnapshot): User | null => {
  if (!doc.exists) {
    return null;
  }

  const data = doc.data() as Omit<User, "id">;
  return {
    id: doc.id,
    ...data
  };
};
