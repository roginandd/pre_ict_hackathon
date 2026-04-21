import { Router } from "express";
import multer, { type FileFilterCallback } from "multer";
import { optionalAuth, requireAuth } from "../../app/middleware/auth.middleware.js";
import { UsersController } from "./users.controller.js";
import { UsersService } from "./users.service.js";
import { BadRequestError } from "../../shared/errors/bad-request.error.js";

const createSingleFileUpload = (
  allowedMimeTypes: string[],
  fileSizeLimitBytes: number,
  errorMessage: string
) =>
  multer({
    storage: multer.memoryStorage(),
    limits: {
      files: 1,
      fileSize: fileSizeLimitBytes
    },
    fileFilter: (_req, file, callback: FileFilterCallback) => {
      if (!allowedMimeTypes.includes(file.mimetype)) {
        callback(new BadRequestError(errorMessage));
        return;
      }

      callback(null, true);
    }
  });

const imageUploadMiddleware = createSingleFileUpload(
  ["image/jpeg", "image/png", "image/webp", "image/gif"],
  10 * 1024 * 1024,
  "Only JPEG, PNG, WebP, and GIF image files are allowed"
);

const documentUploadMiddleware = createSingleFileUpload(
  [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ],
  25 * 1024 * 1024,
  "Only PDF, DOC, and DOCX files are allowed"
);

const resumeApplicantProfileUploadMiddleware = createSingleFileUpload(
  ["application/pdf"],
  25 * 1024 * 1024,
  "Only PDF files are allowed for resume-based profile creation"
);

const certificateEvidenceUploadMiddleware = createSingleFileUpload(
  ["application/pdf", "image/jpeg", "image/png", "image/webp"],
  25 * 1024 * 1024,
  "Only PDF, JPEG, PNG, and WebP files are allowed for certificate uploads"
);

export const createUsersRouter = (usersService: UsersService) => {
  const router = Router();
  const controller = new UsersController(usersService);

  router.get("/me", requireAuth, async (req, res, next) => {
    try {
      await controller.getMe(req, res);
    } catch (error) {
      next(error);
    }
  });

  router.patch("/me", requireAuth, async (req, res, next) => {
    try {
      await controller.updateMe(req, res);
    } catch (error) {
      next(error);
    }
  });

  router.put("/me/applicant-profile", requireAuth, async (req, res, next) => {
    try {
      await controller.updateApplicantProfile(req, res);
    } catch (error) {
      next(error);
    }
  });

  router.post(
    "/me/applicant-profile/from-resume",
    optionalAuth,
    resumeApplicantProfileUploadMiddleware.single("file"),
    async (req, res, next) => {
      try {
        await controller.createApplicantProfileFromResume(req, res);
      } catch (error) {
        next(error);
      }
    }
  );

  router.post(
    "/me/applicant-profile/manual",
    optionalAuth,
    certificateEvidenceUploadMiddleware.single("file"),
    async (req, res, next) => {
      try {
        await controller.createApplicantProfileManually(req, res);
      } catch (error) {
        next(error);
      }
    }
  );

  router.post("/me/avatar-upload", requireAuth, async (req, res, next) => {
    try {
      await controller.createAvatarUpload(req, res);
    } catch (error) {
      next(error);
    }
  });

  router.post("/image-upload", requireAuth, imageUploadMiddleware.single("file"), async (req, res, next) => {
    try {
      await controller.uploadImage(req, res);
    } catch (error) {
      next(error);
    }
  });

  router.post("/pdf-upload", requireAuth, documentUploadMiddleware.single("file"), async (req, res, next) => {
    try {
      await controller.uploadPdf(req, res);
    } catch (error) {
      next(error);
    }
  });

  return router;
};
