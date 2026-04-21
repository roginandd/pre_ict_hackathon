import { Request, Response } from "express";
import {
  createAvatarUploadSchema,
  manualApplicantProfileInputSchema,
  resumeApplicantProfileUploadSchema,
  updateMyProfileSchema,
  upsertApplicantProfileSchema
} from "./users.schema.js";
import { UsersService } from "./users.service.js";
import { UnauthorizedError } from "../../shared/errors/unauthorized.error.js";
import { BadRequestError } from "../../shared/errors/bad-request.error.js";

export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  async getMe(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedError();
    }

    const user = await this.usersService.getById(userId);

    res.status(200).json({ data: user });
  }

  async updateMe(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedError();
    }

    const input = updateMyProfileSchema.parse(req.body);
    const user = await this.usersService.updateMyProfile(userId, input);

    res.status(200).json({ data: user });
  }

  /**
   * PUT /api/v1/users/me/applicant-profile
   * Protected — upserts the authenticated user's structured applicant profile.
   *
   * Example body:
   * {
   *   "basicInfo": {
   *     "fullName": "Juan Dela Cruz",
   *     "email": "juan.delacruz@example.com",
   *     "phone": "+63 912 345 6789",
   *     "location": "Quezon City, Philippines",
   *     "links": {
   *       "linkedin": "https://www.linkedin.com/in/juandelacruz",
   *       "portfolio": "https://juandelacruz.dev",
   *       "github": "https://github.com/juandelacruz"
   *     }
   *   },
   *   "targetJob": {
   *     "desiredJobTitles": ["Backend Developer", "Full Stack Developer"],
   *     "preferredWorkSetup": "Hybrid",
   *     "employmentType": "Full-time"
   *   },
   *   "skills": {
   *     "technical": [
   *       { "name": "Node.js", "proficiencyLevel": "Advanced", "yearsOfExperience": 3 },
   *       { "name": "TypeScript", "proficiencyLevel": "Advanced", "yearsOfExperience": 3 }
   *     ],
   *     "soft": [
   *       { "name": "Communication", "rating": 4 },
   *       { "name": "Problem Solving", "rating": 5 }
   *     ]
   *   },
   *   "certifications": [
   *     { "name": "AWS Certified Cloud Practitioner", "issuingOrganization": "Amazon Web Services" }
   *   ],
   *   "workExperience": [
   *     {
   *       "jobTitle": "Backend Developer",
   *       "companyName": "Tech Solutions PH",
   *       "startDate": "2022-01",
   *       "endDate": "2025-03",
   *       "responsibilities": ["Built REST APIs with Node.js and Express"],
   *       "toolsAndTechnologiesUsed": ["Node.js", "Express", "TypeScript", "PostgreSQL"]
   *     }
   *   ],
   *   "education": [
   *     { "degree": "BS Information Technology", "schoolName": "PUP", "yearGraduated": "2024" }
   *   ],
   *   "projects": [
   *     {
   *       "projectTitle": "Job Matching Portal",
   *       "description": "Built a job matching web app using React, Node.js, and PostgreSQL.",
   *       "technologiesUsed": ["React", "Node.js", "PostgreSQL"],
   *       "role": "Lead Developer"
   *     }
   *   ]
   * }
   */
  async updateApplicantProfile(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedError();
    }

    const input = upsertApplicantProfileSchema.parse(req.body);
    const user = await this.usersService.updateApplicantProfile(userId, input);

    res.status(200).json({ data: user });
  }

  async createApplicantProfileFromResume(req: Request, res: Response) {
    if (!req.file) {
      throw new BadRequestError("Resume PDF file is required");
    }

    const input = resumeApplicantProfileUploadSchema.parse(req.body);
    const result = await this.usersService.createApplicantProfileFromResume(
      req.user?.id,
      req.file,
      input.useAiCertNormalization
    );

    res.status(200).json({ data: result });
  }

  async createApplicantProfileManually(req: Request, res: Response) {
    const input = manualApplicantProfileInputSchema.parse(req.body);
    const result = await this.usersService.createApplicantProfileManually(
      req.user?.id,
      input.resumeText,
      req.file,
      input.useAiCertNormalization
    );

    res.status(200).json({ data: result });
  }

  async createAvatarUpload(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedError();
    }

    const input = createAvatarUploadSchema.parse(req.body);
    const upload = await this.usersService.createMyAvatarUpload(userId, input.contentType);

    res.status(200).json({ data: upload });
  }

  async uploadImage(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedError();
    }

    if (!req.file) {
      throw new BadRequestError("Image file is required");
    }

    const upload = await this.usersService.uploadMyImage(userId, req.file);

    res.status(200).json({ data: upload });
  }

  async uploadPdf(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedError();
    }

    if (!req.file) {
      throw new BadRequestError("PDF or document file is required");
    }

    const upload = await this.usersService.uploadMyDocument(userId, req.file);

    res.status(200).json({ data: upload });
  }
}
