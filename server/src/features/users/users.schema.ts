import { z } from "zod";
import { BadRequestError } from "../../shared/errors/bad-request.error.js";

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

const applicantLinksSchema = z.object({
  linkedin: z.string().url().optional(),
  portfolio: z.string().url().optional(),
  github: z.string().url().optional()
});

const basicInfoSchema = z.object({
  fullName: z.string().trim().min(1).max(120),
  email: z.string().trim().email(),
  phone: z.string().trim().min(3).max(30).optional(),
  location: z.string().trim().min(1).max(160).optional(),
  links: applicantLinksSchema.optional()
});

const targetJobSchema = z.object({
  desiredJobTitles: z.array(z.string().trim().min(1).max(120)).default([]),
  preferredWorkSetup: z.enum(["Remote", "On-site", "Hybrid"]).optional(),
  employmentType: z.enum(["Full-time", "Part-time", "Contract", "Freelance", "Internship"]).optional()
});

const technicalSkillSchema = z.object({
  name: z.string().trim().min(1).max(120),
  proficiencyLevel: z.enum(["Beginner", "Intermediate", "Advanced"]),
  yearsOfExperience: z.number().min(0).max(80).optional()
});

const softSkillSchema = z.object({
  name: z.string().trim().min(1).max(120),
  rating: z.number().int().min(1).max(5).optional()
});

const certificationSchema = z.object({
  name: z.string().trim().min(1).max(160),
  issuingOrganization: z.string().trim().min(1).max(160).optional(),
  dateObtained: z.string().trim().min(1).max(60).optional(),
  expiryDate: z.string().trim().min(1).max(60).optional()
});

const workExperienceSchema = z.object({
  jobTitle: z.string().trim().min(1).max(160),
  companyName: z.string().trim().min(1).max(160),
  startDate: z.string().trim().min(1).max(60),
  endDate: z.string().trim().min(1).max(60).optional(),
  responsibilities: z.array(z.string().trim().min(1).max(500)).default([]),
  toolsAndTechnologiesUsed: z.array(z.string().trim().min(1).max(120)).default([])
});

const educationSchema = z.object({
  degree: z.string().trim().min(1).max(160),
  schoolName: z.string().trim().min(1).max(160),
  yearGraduated: z.string().trim().min(1).max(20).optional(),
  honorsOrAwards: z.array(z.string().trim().min(1).max(160)).default([])
});

const projectSchema = z.object({
  projectTitle: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(2000),
  technologiesUsed: z.array(z.string().trim().min(1).max(120)).default([]),
  role: z.string().trim().min(1).max(120).optional(),
  link: z.string().url().optional()
});

const additionalInfoSchema = z.object({
  languagesSpoken: z.array(z.string().trim().min(1).max(120)).default([]),
  trainingsOrWorkshops: z.array(z.string().trim().min(1).max(160)).default([]),
  awardsOrAchievements: z.array(z.string().trim().min(1).max(160)).default([])
});

export const upsertApplicantProfileSchema = z.object({
  basicInfo: basicInfoSchema,
  targetJob: targetJobSchema.optional(),
  skills: z.object({
    technical: z.array(technicalSkillSchema).default([]),
    soft: z.array(softSkillSchema).default([])
  }),
  certifications: z.array(certificationSchema).default([]),
  workExperience: z.array(workExperienceSchema).default([]),
  education: z.array(educationSchema).default([]),
  projects: z.array(projectSchema).default([]),
  additionalInfo: additionalInfoSchema.optional()
});

export const resumeApplicantProfileUploadSchema = z.object({
  useAiCertNormalization: z
    .preprocess((value) => {
      if (typeof value === "string") {
        const normalized = value.trim().toLowerCase();
        if (normalized === "true" || normalized === "1") {
          return true;
        }

        if (normalized === "false" || normalized === "0") {
          return false;
        }
      }

      return value;
    }, z.boolean().optional())
    .transform((value) => value ?? true)
});

export const manualApplicantProfileInputSchema = z.object({
  resumeText: z.string().trim().min(1, "resumeText is required"),
  useAiCertNormalization: z
    .preprocess((value) => {
      if (typeof value === "string") {
        const normalized = value.trim().toLowerCase();
        if (normalized === "true" || normalized === "1") {
          return true;
        }

        if (normalized === "false" || normalized === "0") {
          return false;
        }
      }

      return value;
    }, z.boolean().optional())
    .transform((value) => value ?? true)
});
