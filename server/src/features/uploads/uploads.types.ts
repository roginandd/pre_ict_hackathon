export type UploadCategory = "image" | "document";

export type UploadRecord = {
  id: string;
  userId: string;
  category: UploadCategory;
  objectKey: string;
  mimeType: string;
  originalFileName: string;
  size: number;
  uploadedAt: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateUploadRecordInput = {
  userId: string;
  category: UploadCategory;
  objectKey: string;
  mimeType: string;
  originalFileName: string;
  size: number;
  uploadedAt: string;
};
