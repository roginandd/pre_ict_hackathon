import type { Express } from "express";
import { NotFoundError } from "../../shared/errors/not-found.error.js";
import { BadRequestError } from "../../shared/errors/bad-request.error.js";
import { StorageService } from "../storage/storage.service.js";
import { UploadsRepository } from "../uploads/uploads.repository.js";
import { UsersRepository } from "./users.repository.js";
import { AuthService } from "../auth/auth.service.js";
import {
  extractApplicantProfileFromDocument,
  extractApplicantProfileFromText,
  extractCertificationsFromDocument
} from "../../services/mvp-matching.service.js";
import type {
  ApplicantCertification,
  UpdateMyProfileInput,
  UpsertApplicantProfileInput
} from "./users.types.js";

export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly storageService: StorageService,
    private readonly uploadsRepository: UploadsRepository,
    private readonly authService: AuthService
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

  async updateApplicantProfile(id: string, input: UpsertApplicantProfileInput) {
    const user = await this.usersRepository.updateApplicantProfile(id, input);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    return user;
  }

  async createApplicantProfileFromResume(userId: string | undefined, file: Express.Multer.File, useAiCertNormalization = true) {
    const extraction = await extractApplicantProfileFromDocument({
      userId: userId ?? "public-profile-builder",
      file,
      useAiCertNormalization
    });

    const savedUser = userId ? await this.updateApplicantProfile(userId, extraction.candidateProfile) : null;

    return {
      applicantProfile: extraction.candidateProfile,
      source: extraction.source,
      normalizedByAi: extraction.normalizedByAi,
      savedUser
    };
  }

  async createApplicantProfileManually(
    userId: string | undefined,
    resumeText: string,
    certificateFile?: Express.Multer.File,
    useAiCertNormalization = true
  ) {
    const extraction = await extractApplicantProfileFromText({
      userId: userId ?? "public-profile-builder",
      resumeText,
      useAiCertNormalization
    });
    let applicantProfile = extraction.candidateProfile;

    if (certificateFile) {
      const extractedCertifications = await extractCertificationsFromDocument({
        userId: userId ?? "public-profile-builder",
        file: certificateFile
      });

      if (extractedCertifications.length === 0) {
        throw new BadRequestError("No certifications could be extracted from the uploaded file");
      }

      if (userId) {
        await this.persistSupportingUpload(userId, certificateFile);
      }

      applicantProfile = {
        ...applicantProfile,
        certifications: this.mergeCertifications(applicantProfile.certifications, extractedCertifications)
      };
    }

    const savedUser = userId ? await this.updateApplicantProfile(userId, applicantProfile) : null;
    const signedUp = !userId ? await this.authService.signUpFromApplicantProfile(applicantProfile) : null;

    return {
      applicantProfile,
      source: extraction.source,
      normalizedByAi: extraction.normalizedByAi,
      savedUser: signedUp?.user ?? savedUser,
      auth: signedUp
        ? {
            accessToken: signedUp.accessToken,
            tokenType: "Bearer" as const
          }
        : null
    };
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
    await this.requireExistingUser(id);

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

  private async requireExistingUser(id: string) {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    return user;
  }

  private async persistSupportingUpload(id: string, file: Express.Multer.File) {
    if (file.mimetype.startsWith("image/")) {
      return this.uploadMyImage(id, file);
    }

    return this.uploadMyDocument(id, file);
  }

  private mergeCertifications(
    existing: ApplicantCertification[],
    extracted: ApplicantCertification[]
  ): ApplicantCertification[] {
    const merged = existing.map((item) => ({ ...item }));

    for (const next of extracted) {
      const normalizedName = next.name.trim().toLowerCase();
      const existingIndex = merged.findIndex((item) => item.name.trim().toLowerCase() === normalizedName);

      if (existingIndex >= 0) {
        const current = merged[existingIndex];
        merged[existingIndex] = {
          ...next,
          ...current,
          issuingOrganization: current?.issuingOrganization ?? next.issuingOrganization,
          dateObtained: current?.dateObtained ?? next.dateObtained,
          expiryDate: current?.expiryDate ?? next.expiryDate
        };
        continue;
      }

      merged.push(next);
    }

    return merged;
  }
}
