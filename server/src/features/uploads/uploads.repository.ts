import { firestore } from "../../app/config/firebase.js";
import { env } from "../../app/config/env.js";
import type { CreateUploadRecordInput, UploadRecord } from "./uploads.types.js";
import { mapUploadSnapshot } from "./uploads.mapper.js";

export class UploadsRepository {
  private readonly collection = firestore.collection("uploads");

  async create(input: CreateUploadRecordInput): Promise<UploadRecord> {
    const now = new Date().toISOString();
    const docRef = this.collection.doc();
    const data: Omit<UploadRecord, "id"> = {
      userId: input.userId,
      category: input.category,
      objectKey: input.objectKey,
      mimeType: input.mimeType,
      originalFileName: input.originalFileName,
      size: input.size,
      uploadedAt: input.uploadedAt,
      createdAt: now,
      updatedAt: now
    };

    await docRef.set(data);

    const saved = await docRef.get();
    const upload = mapUploadSnapshot(saved);
    if (!upload) {
      throw new Error("Failed to load saved upload record");
    }

    return upload;
  }
}
