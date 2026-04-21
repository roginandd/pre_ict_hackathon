import type { DocumentSnapshot } from "firebase-admin/firestore";
import type {
  ApplicantProfile,
  ApplicantProject,
  ApplicantTechnicalSkill,
  ApplicantWorkExperience,
  User
} from "./users.types.js";

const toIsoString = (value: unknown) => {
  if (typeof value === "string") {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }

  return new Date().toISOString();
};

const deriveApplicantProfile = (data: Record<string, unknown>): ApplicantProfile | undefined => {
  if (data.applicantProfile && typeof data.applicantProfile === "object") {
    return data.applicantProfile as ApplicantProfile;
  }

  const skills = Array.isArray(data.skills) ? (data.skills as string[]) : [];
  const experiences = Array.isArray(data.experiences)
    ? (data.experiences as Array<Record<string, unknown>>)
    : [];
  const education = Array.isArray(data.education)
    ? (data.education as Array<Record<string, unknown>>)
    : [];
  const projects = Array.isArray(data.projects)
    ? (data.projects as Array<Record<string, unknown>>)
    : [];
  const socialLinks =
    data.socialLinks && typeof data.socialLinks === "object"
      ? (data.socialLinks as Record<string, unknown>)
      : {};

  if (
    skills.length === 0 &&
    experiences.length === 0 &&
    education.length === 0 &&
    projects.length === 0 &&
    typeof data.name !== "string" &&
    typeof data.displayName !== "string"
  ) {
    return undefined;
  }

  const technicalSkills: ApplicantTechnicalSkill[] = skills.map((name) => ({
    name,
    proficiencyLevel: "Intermediate"
  }));

  const workExperience: ApplicantWorkExperience[] = experiences.map((experience) => ({
    jobTitle: String(experience.role ?? "Experience"),
    companyName: String(experience.company ?? "Company"),
    startDate:
      `${String(experience.startMonth ?? "")} ${String(experience.startYear ?? "")}`.trim() || "Unknown",
    endDate:
      experience.isCurrent === true
        ? "Present"
        : `${String(experience.endMonth ?? "")} ${String(experience.endYear ?? "")}`.trim() || undefined,
    responsibilities:
      typeof experience.description === "string" && experience.description.trim().length > 0
        ? [experience.description]
        : [],
    toolsAndTechnologiesUsed: Array.isArray(experience.skillsUsed)
      ? experience.skillsUsed.map((item) => String(item))
      : []
  }));

  const applicantProjects: ApplicantProject[] = projects.map((project) => ({
    projectTitle: String(project.name ?? project.title ?? "Project"),
    description: String(project.description ?? ""),
    technologiesUsed: Array.isArray(project.techStack) ? project.techStack.map((item) => String(item)) : [],
    link: typeof project.link === "string" ? project.link : undefined
  }));

  return {
    basicInfo: {
      fullName: String(data.name ?? data.displayName ?? "Applicant"),
      email: String(data.email ?? ""),
      links: {
        linkedin: typeof socialLinks.linkedin === "string" ? socialLinks.linkedin : undefined,
        github: typeof socialLinks.github === "string" ? socialLinks.github : undefined
      }
    },
    skills: {
      technical: technicalSkills,
      soft: []
    },
    certifications: [],
    workExperience,
    education: education.map((item) => ({
      degree: String(item.degree ?? item.institution ?? "Education"),
      schoolName: String(item.schoolName ?? item.institution ?? "School"),
      yearGraduated: typeof item.year === "string" ? item.year : typeof item.schoolYear === "string" ? item.schoolYear : undefined
    })),
    projects: applicantProjects
  };
};

export const mapUserSnapshot = (doc: DocumentSnapshot): User | null => {
  if (!doc.exists) {
    return null;
  }

  const rawData = (doc.data() ?? {}) as Record<string, unknown>;
  const applicantProfile = deriveApplicantProfile(rawData);

  return {
    id: doc.id,
    ...(rawData as Omit<User, "id">),
    displayName: String(rawData.displayName ?? rawData.name ?? ""),
    avatarUrl:
      typeof rawData.avatarUrl === "string"
        ? rawData.avatarUrl
        : typeof rawData.photoUrl === "string"
          ? rawData.photoUrl
          : undefined,
    name: typeof rawData.name === "string" ? rawData.name : undefined,
    photoUrl: typeof rawData.photoUrl === "string" ? rawData.photoUrl : undefined,
    applicantProfile,
    createdAt: toIsoString(rawData.createdAt),
    updatedAt: toIsoString(rawData.updatedAt)
  };
};
