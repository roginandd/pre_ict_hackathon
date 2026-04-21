import type {
  EducationEntry as LegacyEducationEntry,
  ProjectEntry as LegacyProjectEntry,
  ResumeDataServer,
  SocialLinks,
  WorkExperience as LegacyWorkExperience
} from "../../types/index.js";

export type User = {
  id: string;
  googleId: string;
  email: string;
  displayName: string;
  needsOnboarding?: boolean;
  avatarUrl?: string;
  name?: string;
  photoUrl?: string;
  skills?: string[];
  experiences?: LegacyWorkExperience[];
  education?: LegacyEducationEntry[];
  projects?: LegacyProjectEntry[];
  socialLinks?: SocialLinks;
  savedJobIds?: string[];
  resumeData?: ResumeDataServer;
  applicantProfile?: ApplicantProfile;
  createdAt: string;
  updatedAt: string;
};

export type ApplicantLinkSet = {
  linkedin?: string;
  portfolio?: string;
  github?: string;
};

export type ApplicantBasicInfo = {
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  links?: ApplicantLinkSet;
};

export type ApplicantTargetJob = {
  desiredJobTitles: string[];
  preferredWorkSetup?: "Remote" | "On-site" | "Hybrid";
  employmentType?: "Full-time" | "Part-time" | "Contract" | "Freelance" | "Internship";
};

export type ApplicantTechnicalSkill = {
  name: string;
  proficiencyLevel: "Beginner" | "Intermediate" | "Advanced";
  yearsOfExperience?: number;
};

export type ApplicantSoftSkill = {
  name: string;
  rating?: number;
};

export type ApplicantCertification = {
  name: string;
  issuingOrganization?: string;
  dateObtained?: string;
  expiryDate?: string;
};

export type ApplicantWorkExperience = {
  jobTitle: string;
  companyName: string;
  startDate: string;
  endDate?: string;
  responsibilities: string[];
  toolsAndTechnologiesUsed: string[];
};

export type ApplicantEducation = {
  degree: string;
  schoolName: string;
  yearGraduated?: string;
  honorsOrAwards?: string[];
};

export type ApplicantProject = {
  projectTitle: string;
  description: string;
  technologiesUsed: string[];
  role?: string;
  link?: string;
};

export type ApplicantAdditionalInfo = {
  languagesSpoken?: string[];
  trainingsOrWorkshops?: string[];
  awardsOrAchievements?: string[];
};

export type ApplicantProfile = {
  basicInfo: ApplicantBasicInfo;
  targetJob?: ApplicantTargetJob;
  skills: {
    technical: ApplicantTechnicalSkill[];
    soft: ApplicantSoftSkill[];
  };
  certifications: ApplicantCertification[];
  workExperience: ApplicantWorkExperience[];
  education: ApplicantEducation[];
  projects: ApplicantProject[];
  additionalInfo?: ApplicantAdditionalInfo;
};

export type CreateUserInput = {
  googleId: string;
  email: string;
  displayName: string;
  needsOnboarding?: boolean;
  avatarUrl?: string;
  applicantProfile?: ApplicantProfile;
};

export type GoogleProfileInput = {
  googleId: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
};

export type UpdateMyProfileInput = {
  displayName?: string;
  avatarUrl?: string;
};

export type UpsertApplicantProfileInput = ApplicantProfile;
