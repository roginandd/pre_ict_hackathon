import { z } from "zod";

export const updateMyProfileSchema = z
  .object({
    displayName: z.string().trim().min(1).max(100).optional(),
    avatarUrl: z.string().url().optional()
  })
  .refine((value) => value.displayName !== undefined || value.avatarUrl !== undefined, {
    message: "At least one field must be provided"
  });

export const createAvatarUploadSchema = z.object({
  contentType: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif"])
});
