// @ts-nocheck
// ─────────────────────────────────────────────────────────────
// Auth Service
// Handles user creation/lookup in Firestore upon Google OAuth login,
// and user profile management (skills, experiences).
// ─────────────────────────────────────────────────────────────
import { db } from "../config/firebase.js";
import { logger } from "../utils/logger.js";
import type {
  User,
  WorkExperience,
  AddExperienceDto,
  EducationEntry,
  Project,
  SocialLinks,
  AddProjectDto,
  UpdateProjectDto,
} from "../types/index.js";
import { randomUUID } from "crypto";

const USERS_COLLECTION = "users";

const normalizeDate = (value: unknown): Date => {
  if (value instanceof Date) {
    return value;
  }

  if (typeof value === "object" && value !== null && "toDate" in value) {
    const toDate = (value as { toDate?: () => Date }).toDate;
    if (typeof toDate === "function") {
      return toDate.call(value);
    }
  }

  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }

  return new Date();
};

/**
 * Finds an existing user or creates a new one upon first Google login.
 * The Firestore document ID is the Firebase Auth UID.
 *
 * @returns The user document and whether they are newly created (for onboarding flow).
 */
export const findOrCreateUser = async (
  uid: string,
  email: string,
  name: string,
  photoUrl?: string
): Promise<{ user: User; isNewUser: boolean }> => {
  const userRef = db.collection(USERS_COLLECTION).doc(uid);
  const snapshot = await userRef.get();

  // ── Returning user ──
  if (snapshot.exists) {
    const data = snapshot.data()!;
    const user: User = {
      id: snapshot.id,
      googleId: data.googleId,
      email: data.email,
      name: data.name,
      photoUrl: data.photoUrl,
      skills: data.skills || [],
      experiences: data.experiences || [],
      education: data.education || [],
      projects: data.projects || [],
      socialLinks: data.socialLinks || {},
      savedJobIds: data.savedJobIds || [],
      resumeData: data.resumeData || undefined,
      createdAt: normalizeDate(data.createdAt),
      updatedAt: normalizeDate(data.updatedAt),
    };
    logger.info(`Returning user logged in: ${email}`);
    return { user, isNewUser: false };
  }

  // ── New user — create Firestore document ──
  const now = new Date();
  const newUser: User = {
    id: uid,
    googleId: uid, // Firebase UID doubles as the Google ID for Firebase Auth
    email,
    name,
    photoUrl,
    skills: [], // Empty until onboarding
    experiences: [],
    education: [],
    projects: [],
    socialLinks: {},
    savedJobIds: [], // Empty for new users
    createdAt: now,
    updatedAt: now,
  };

  await userRef.set({
    googleId: newUser.googleId,
    email: newUser.email,
    name: newUser.name,
    photoUrl: newUser.photoUrl || null,
    skills: newUser.skills,
    experiences: newUser.experiences,
    education: newUser.education,
    projects: newUser.projects,
    socialLinks: newUser.socialLinks,
    savedJobIds: newUser.savedJobIds,
    createdAt: now,
    updatedAt: now,
  });

  logger.success(`New user created: ${email} (${uid})`);
  return { user: newUser, isNewUser: true };
};

/**
 * Synchronizes the user's global skills list based on their work history.
 * Maintains unique skills from both manual input and experiences.
 */
const syncUserSkills = async (
  uid: string,
  currentSkills: string[],
  experiences: WorkExperience[]
): Promise<string[]> => {
  const experienceSkills = experiences.flatMap((exp) => exp.skillsUsed);
  const combinedSkills = new Set([...currentSkills, ...experienceSkills]);
  const uniqueSkills = Array.from(combinedSkills).filter((s) => s.trim().length > 0);

  await db.collection(USERS_COLLECTION).doc(uid).update({
    skills: uniqueSkills,
    updatedAt: new Date(),
  });

  return uniqueSkills;
};

/**
 * Adds a new work experience to the user's profile.
 * Triggers a skill synchronization side-effect.
 */
export const addWorkExperience = async (uid: string, dto: AddExperienceDto): Promise<User> => {
  const userRef = db.collection(USERS_COLLECTION).doc(uid);
  const snapshot = await userRef.get();

  if (!snapshot.exists) {
    throw new Error(`User ${uid} not found`);
  }

  const data = snapshot.data()!;
  const experiences: WorkExperience[] = data.experiences || [];
  const currentSkills: string[] = data.skills || [];

  const newExperience: WorkExperience = {
    id: randomUUID(),
    ...dto,
  };

  const updatedExperiences = [...experiences, newExperience];

  // Atomic update of experiences
  await userRef.update({
    experiences: updatedExperiences,
    updatedAt: new Date(),
  });

  // Sync skills (side effect)
  const syncedSkills = await syncUserSkills(uid, currentSkills, updatedExperiences);

  return {
    id: uid,
    googleId: data.googleId,
    email: data.email,
    name: data.name,
    photoUrl: data.photoUrl,
    skills: syncedSkills,
    experiences: updatedExperiences,
    education: data.education || [],
    projects: data.projects || [],
    socialLinks: data.socialLinks || {},
    savedJobIds: data.savedJobIds || [],
    resumeData: data.resumeData || undefined,
    createdAt: normalizeDate(data.createdAt),
    updatedAt: new Date(),
  };
};

/**
 * Updates the user's skills array (called during onboarding or profile edit).
 */
export const updateUserSkills = async (uid: string, skills: string[]): Promise<User> => {
  const userRef = db.collection(USERS_COLLECTION).doc(uid);
  const snapshot = await userRef.get();

  if (!snapshot.exists) {
    throw new Error(`User ${uid} not found in Firestore`);
  }

  const now = new Date();
  await userRef.update({
    skills,
    updatedAt: now,
  });

  const data = snapshot.data()!;
  return {
    id: uid,
    googleId: data.googleId,
    email: data.email,
    name: data.name,
    photoUrl: data.photoUrl,
    skills,
    experiences: data.experiences || [],
    education: data.education || [],
    projects: data.projects || [],
    socialLinks: data.socialLinks || {},
    savedJobIds: data.savedJobIds || [],
    resumeData: data.resumeData || undefined,
    createdAt: normalizeDate(data.createdAt),
    updatedAt: now,
  };
};

/**
 * Saves a job posting for a user.
 */
export const saveJob = async (uid: string, jobPostingId: string): Promise<string[]> => {
  const userRef = db.collection(USERS_COLLECTION).doc(uid);
  const snapshot = await userRef.get();

  if (!snapshot.exists) {
    throw new Error(`User ${uid} not found`);
  }

  const data = snapshot.data()!;
  const savedJobIds: string[] = data.savedJobIds || [];

  if (savedJobIds.includes(jobPostingId)) {
    return savedJobIds;
  }

  const updatedSavedJobs = [...savedJobIds, jobPostingId];
  await userRef.update({
    savedJobIds: updatedSavedJobs,
    updatedAt: new Date(),
  });

  return updatedSavedJobs;
};

/**
 * Unsaves a job posting for a user.
 */
export const unsaveJob = async (uid: string, jobPostingId: string): Promise<string[]> => {
  const userRef = db.collection(USERS_COLLECTION).doc(uid);
  const snapshot = await userRef.get();

  if (!snapshot.exists) {
    throw new Error(`User ${uid} not found`);
  }

  const data = snapshot.data()!;
  const savedJobIds: string[] = data.savedJobIds || [];

  const updatedSavedJobs = savedJobIds.filter((id) => id !== jobPostingId);
  await userRef.update({
    savedJobIds: updatedSavedJobs,
    updatedAt: new Date(),
  });

  return updatedSavedJobs;
};

/**
 * Gets a user by their Firebase UID.
 */
export const getUserById = async (uid: string): Promise<User | null> => {
  const snapshot = await db.collection(USERS_COLLECTION).doc(uid).get();

  if (!snapshot.exists) return null;

  const data = snapshot.data()!;
  return {
    id: snapshot.id,
    googleId: data.googleId,
    email: data.email,
    name: data.name,
    photoUrl: data.photoUrl,
    skills: data.skills || [],
    experiences: data.experiences || [],
    education: data.education || [],
    projects: data.projects || [],
    socialLinks: data.socialLinks || {},
    savedJobIds: data.savedJobIds || [],
    resumeData: data.resumeData || undefined,
    applicantProfile: data.applicantProfile || undefined,
    createdAt: normalizeDate(data.createdAt),
    updatedAt: normalizeDate(data.updatedAt),
  } as User & { applicantProfile?: unknown };
};

/**
 * Replaces the user's education array.
 */
export const updateEducation = async (uid: string, education: EducationEntry[]): Promise<User> => {
  const userRef = db.collection(USERS_COLLECTION).doc(uid);
  const snapshot = await userRef.get();

  if (!snapshot.exists) {
    throw new Error(`User ${uid} not found`);
  }

  const now = new Date();
  await userRef.update({ education, updatedAt: now });

  const data = snapshot.data()!;
  return {
    id: uid,
    googleId: data.googleId,
    email: data.email,
    name: data.name,
    photoUrl: data.photoUrl,
    skills: data.skills || [],
    experiences: data.experiences || [],
    education,
    projects: data.projects || [],
    socialLinks: data.socialLinks || {},
    savedJobIds: data.savedJobIds || [],
    createdAt: normalizeDate(data.createdAt),
    updatedAt: now,
  };
};

/**
 * Updates the user's social links object.
 */
export const updateSocialLinks = async (uid: string, socialLinks: SocialLinks): Promise<User> => {
  const userRef = db.collection(USERS_COLLECTION).doc(uid);
  const snapshot = await userRef.get();

  if (!snapshot.exists) {
    throw new Error(`User ${uid} not found`);
  }

  const now = new Date();
  await userRef.update({ socialLinks, updatedAt: now });

  const data = snapshot.data()!;
  return {
    id: uid,
    googleId: data.googleId,
    email: data.email,
    name: data.name,
    photoUrl: data.photoUrl,
    skills: data.skills || [],
    experiences: data.experiences || [],
    education: data.education || [],
    projects: data.projects || [],
    socialLinks,
    savedJobIds: data.savedJobIds || [],
    createdAt: normalizeDate(data.createdAt),
    updatedAt: now,
  };
};

/**
 * Replaces the user's entire projects array (bulk update).
 */
export const updateProjects = async (uid: string, projects: Project[]): Promise<User> => {
  const userRef = db.collection(USERS_COLLECTION).doc(uid);
  const snapshot = await userRef.get();

  if (!snapshot.exists) {
    throw new Error(`User ${uid} not found`);
  }

  const now = new Date();
  const data = snapshot.data()!;
  const updatePayload: Record<string, unknown> = {
    projects,
    updatedAt: now,
  };

  // Sync resumeData.projects if resume exists
  if (data.resumeData) {
    updatePayload.resumeData = {
      ...data.resumeData,
      projects: projects.map((p) => ({
        name: p.name,
        description: p.description,
        techStack: p.techStack,
        link: p.link,
        highlights: p.highlights,
      })),
    };
  }

  await userRef.update(updatePayload);

  return {
    id: uid,
    googleId: data.googleId,
    email: data.email,
    name: data.name,
    photoUrl: data.photoUrl,
    skills: data.skills || [],
    experiences: data.experiences || [],
    education: data.education || [],
    projects,
    socialLinks: data.socialLinks || {},
    savedJobIds: data.savedJobIds || [],
    resumeData: data.resumeData || undefined,
    createdAt: normalizeDate(data.createdAt),
    updatedAt: now,
  };
};

// ─────────────────────────────────────────────────────────────
// Projects CRUD
// ─────────────────────────────────────────────────────────────

/**
 * Adds a new project to the user's profile.
 * Also auto-appends to resumeData.projects if a saved resume exists.
 */
export const addProject = async (uid: string, dto: AddProjectDto): Promise<User> => {
  const userRef = db.collection(USERS_COLLECTION).doc(uid);
  const snapshot = await userRef.get();

  if (!snapshot.exists) {
    throw new Error(`User ${uid} not found`);
  }

  const data = snapshot.data()!;
  const projects: Project[] = data.projects || [];

  const newProject: Project = {
    id: randomUUID(),
    ...dto,
  };

  const updatedProjects = [...projects, newProject];

  // Build update payload
  const updatePayload: Record<string, unknown> = {
    projects: updatedProjects,
    updatedAt: new Date(),
  };

  // Auto-append to resumeData.projects if resume exists
  if (data.resumeData) {
    const resumeProjects = data.resumeData.projects || [];
    updatePayload.resumeData = {
      ...data.resumeData,
      projects: [
        ...resumeProjects,
        {
          name: dto.name,
          description: dto.description,
          techStack: dto.techStack,
          link: dto.link,
          highlights: dto.highlights,
        },
      ],
    };
  }

  await userRef.update(updatePayload);

  return {
    id: uid,
    googleId: data.googleId,
    email: data.email,
    name: data.name,
    photoUrl: data.photoUrl,
    skills: data.skills || [],
    experiences: data.experiences || [],
    education: data.education || [],
    projects: updatedProjects,
    socialLinks: data.socialLinks || {},
    savedJobIds: data.savedJobIds || [],
    resumeData: data.resumeData || undefined,
    createdAt: normalizeDate(data.createdAt),
    updatedAt: new Date(),
  };
};

/**
 * Updates an existing project by ID.
 */
export const updateProject = async (
  uid: string,
  projectId: string,
  dto: UpdateProjectDto
): Promise<User> => {
  const userRef = db.collection(USERS_COLLECTION).doc(uid);
  const snapshot = await userRef.get();

  if (!snapshot.exists) {
    throw new Error(`User ${uid} not found`);
  }

  const data = snapshot.data()!;
  const projects: Project[] = data.projects || [];
  const idx = projects.findIndex((p) => p.id === projectId);

  if (idx === -1) {
    throw new Error(`Project ${projectId} not found`);
  }

  projects[idx] = { ...projects[idx], ...dto };

  const updatePayload: Record<string, unknown> = {
    projects,
    updatedAt: new Date(),
  };

  // Sync resumeData.projects if resume exists
  if (data.resumeData) {
    updatePayload.resumeData = {
      ...data.resumeData,
      projects: projects.map((p) => ({
        name: p.name,
        description: p.description,
        techStack: p.techStack,
        link: p.link,
        highlights: p.highlights,
      })),
    };
  }

  await userRef.update(updatePayload);

  return {
    id: uid,
    googleId: data.googleId,
    email: data.email,
    name: data.name,
    photoUrl: data.photoUrl,
    skills: data.skills || [],
    experiences: data.experiences || [],
    education: data.education || [],
    projects,
    socialLinks: data.socialLinks || {},
    savedJobIds: data.savedJobIds || [],
    resumeData: data.resumeData || undefined,
    createdAt: normalizeDate(data.createdAt),
    updatedAt: new Date(),
  };
};

/**
 * Deletes a project by ID.
 */
export const deleteProject = async (uid: string, projectId: string): Promise<User> => {
  const userRef = db.collection(USERS_COLLECTION).doc(uid);
  const snapshot = await userRef.get();

  if (!snapshot.exists) {
    throw new Error(`User ${uid} not found`);
  }

  const data = snapshot.data()!;
  const projects: Project[] = data.projects || [];
  const updatedProjects = projects.filter((p) => p.id !== projectId);

  const updatePayload: Record<string, unknown> = {
    projects: updatedProjects,
    updatedAt: new Date(),
  };

  // Sync resumeData.projects if resume exists
  if (data.resumeData) {
    updatePayload.resumeData = {
      ...data.resumeData,
      projects: updatedProjects.map((p) => ({
        name: p.name,
        description: p.description,
        techStack: p.techStack,
        link: p.link,
        highlights: p.highlights,
      })),
    };
  }

  await userRef.update(updatePayload);

  return {
    id: uid,
    googleId: data.googleId,
    email: data.email,
    name: data.name,
    photoUrl: data.photoUrl,
    skills: data.skills || [],
    experiences: data.experiences || [],
    education: data.education || [],
    projects: updatedProjects,
    socialLinks: data.socialLinks || {},
    savedJobIds: data.savedJobIds || [],
    resumeData: data.resumeData || undefined,
    createdAt: normalizeDate(data.createdAt),
    updatedAt: new Date(),
  };
};

export const authService = {
  findOrCreateUser,
  updateUserSkills,
  addWorkExperience,
  saveJob,
  unsaveJob,
  getUserById,
  updateEducation,
  updateProjects,
  updateSocialLinks,
  addProject,
  updateProject,
  deleteProject,
};
