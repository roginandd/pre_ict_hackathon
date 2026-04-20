import type { Express } from "express";
import { NotFoundError } from "../../shared/errors/not-found.error.js";
import { StorageService } from "../storage/storage.service.js";
import { UploadsRepository } from "../uploads/uploads.repository.js";
import { UsersRepository } from "./users.repository.js";
import type { UpdateMyProfileInput } from "./users.types.js";

export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly storageService: StorageService,
    private readonly uploadsRepository: UploadsRepository
  ) {}

  async getById(id: string) {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    return user;
  }

  async updateMyProfile(id: string, input: UpdateMyProfileInput) {
    const user = await this.usersRepository.updateMyProfile(id, input);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    return user;
  }

  async createMyAvatarUpload(id: string, contentType: "image/jpeg" | "image/png" | "image/webp" | "image/gif") {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    return this.storageService.createAvatarUpload({
      userId: id,
      contentType
    });
  }

  async uploadMyImage(id: string, file: Express.Multer.File) {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    const uploaded = await this.storageService.uploadUserImage(id, file);

    return this.uploadsRepository.create({
      userId: id,
      category: "image",
      objectKey: uploaded.objectKey,
      mimeType: uploaded.mimeType,
      originalFileName: uploaded.originalFileName,
      size: uploaded.size,
      uploadedAt: uploaded.uploadedAt
    });
  }

  async uploadMyDocument(id: string, file: Express.Multer.File) {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    const uploaded = await this.storageService.uploadUserDocument(id, file);

    return this.uploadsRepository.create({
      userId: id,
      category: "document",
      objectKey: uploaded.objectKey,
      mimeType: uploaded.mimeType,
      originalFileName: uploaded.originalFileName,
      size: uploaded.size,
      uploadedAt: uploaded.uploadedAt
    });
  }
}
