import { randomUUID } from "crypto";
import type { Express } from "express";
import { Upload } from "@aws-sdk/lib-storage";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "../../app/config/env.js";
import { BadRequestError } from "../../shared/errors/bad-request.error.js";

const IMAGE_EXTENSION_BY_CONTENT_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif"
};
const DOCUMENT_EXTENSION_BY_CONTENT_TYPE: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx"
};

type StoredObject = {
  objectKey: string;
  mimeType: string;
  originalFileName: string;
  size: number;
  uploadedAt: string;
};

type CreateAvatarUploadParams = {
  contentType: keyof typeof IMAGE_EXTENSION_BY_CONTENT_TYPE;
  userId: string;
};

export class StorageService {
  private readonly s3Client = new S3Client({
    region: env.AWS_REGION,
    credentials: {
      accessKeyId: env.AWS_ACCESS_KEY_ID,
      secretAccessKey: env.AWS_SECRET_ACCESS_KEY
    }
  });

  private readonly avatarUploadExpirySeconds = env.AWS_PRESIGNED_UPLOAD_EXPIRATION_MINUTES * 60;

  async createAvatarUpload({ contentType, userId }: CreateAvatarUploadParams) {
    const extension = IMAGE_EXTENSION_BY_CONTENT_TYPE[contentType];
    const objectKey = `users/${userId}/avatars/${Date.now()}-${randomUUID()}.${extension}`;

    const command = new PutObjectCommand({
      Bucket: env.AWS_S3_BUCKET_NAME,
      Key: objectKey,
      ContentType: contentType
    });

    const uploadUrl = await getSignedUrl(this.s3Client, command, {
      expiresIn: this.avatarUploadExpirySeconds,
      signableHeaders: new Set(["content-type"])
    });

    return {
      method: "PUT" as const,
      uploadUrl,
      assetUrl: new URL(objectKey, `${env.AWS_CLOUDFRONT_BASE_URL.replace(/\/+$/, "")}/`).toString(),
      objectKey,
      expiresIn: this.avatarUploadExpirySeconds,
      headers: {
        "Content-Type": contentType
      }
    };
  }

  async uploadUserImage(userId: string, file: Express.Multer.File) {
    const extension = IMAGE_EXTENSION_BY_CONTENT_TYPE[file.mimetype];
    if (!extension) {
      throw new BadRequestError("Unsupported image file type");
    }

    return this.uploadFile({
      userId,
      file,
      directory: "images",
      extension
    });
  }

  async uploadUserDocument(userId: string, file: Express.Multer.File) {
    const extension = DOCUMENT_EXTENSION_BY_CONTENT_TYPE[file.mimetype];
    if (!extension) {
      throw new BadRequestError("Unsupported document file type");
    }

    return this.uploadFile({
      userId,
      file,
      directory: "documents",
      extension
    });
  }

  private async uploadFile({
    userId,
    file,
    directory,
    extension
  }: {
    userId: string;
    file: Express.Multer.File;
    directory: string;
    extension: string;
  }) {
    const objectKey = `users/${userId}/${directory}/${Date.now()}-${randomUUID()}.${extension}`;

    const upload = new Upload({
      client: this.s3Client,
      params: {
        Bucket: env.AWS_S3_BUCKET_NAME,
        Key: objectKey,
        Body: file.buffer,
        ContentType: file.mimetype,
        ContentDisposition: `inline; filename="${encodeURIComponent(file.originalname)}"`
      },
      queueSize: 4,
      partSize: 5 * 1024 * 1024,
      leavePartsOnError: false
    });

    await upload.done();

    const uploadedAt = new Date().toISOString();

    return {
      objectKey,
      mimeType: file.mimetype,
      originalFileName: file.originalname,
      size: file.size,
      uploadedAt
    } satisfies StoredObject;
  }
}
