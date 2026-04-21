// @ts-nocheck
// ─────────────────────────────────────────────────────────────
// Job Service
// CRUD operations for JobPosting documents in Firestore,
// plus seed data for the hackathon demo.
// ─────────────────────────────────────────────────────────────
import { db } from "../config/firebase.js";
import { logger } from "../utils/logger.js";
import type { JobPosting, RoleLevel, JobType, WorkMode } from "../types/index.js";

const JOBS_COLLECTION = "jobPostings";

/**
 * Fetches all job postings from Firestore.
 */
export const getAllJobPostings = async (): Promise<JobPosting[]> => {
  const snapshot = await db.collection(JOBS_COLLECTION).orderBy("createdAt", "desc").get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      companyName: data.companyName,
      title: data.title,
      description: data.description,
      requiredSkills: data.requiredSkills || [],
      roleLevel: data.roleLevel as RoleLevel,
      industry: data.industry,
      createdAt: data.createdAt?.toDate() || new Date(),
      location: data.location || undefined,
      jobType: (data.jobType as JobType) || undefined,
      workMode: (data.workMode as WorkMode) || undefined,
      salaryMin: data.salaryMin || undefined,
      salaryMax: data.salaryMax || undefined,
      salaryCurrency: data.salaryCurrency || undefined,
      responsibilities: data.responsibilities || undefined,
      requirements: data.requirements || undefined,
      companyDescription: data.companyDescription || undefined,
      companySize: data.companySize || undefined,
      companyFounded: data.companyFounded || undefined,
      companyWebsite: data.companyWebsite || undefined,
      companyLogoUrl: data.companyLogoUrl || undefined,
    };
  });
};

/**
 * Fetches a single job posting by ID.
 */
export const getJobPostingById = async (id: string): Promise<JobPosting | null> => {
  const doc = await db.collection(JOBS_COLLECTION).doc(id).get();
  if (!doc.exists) return null;

  const data = doc.data()!;
  return {
    id: doc.id,
    companyName: data.companyName,
    title: data.title,
    description: data.description,
    requiredSkills: data.requiredSkills || [],
    roleLevel: data.roleLevel as RoleLevel,
    industry: data.industry,
    createdAt: data.createdAt?.toDate() || new Date(),
    location: data.location || undefined,
    jobType: (data.jobType as JobType) || undefined,
    workMode: (data.workMode as WorkMode) || undefined,
    salaryMin: data.salaryMin || undefined,
    salaryMax: data.salaryMax || undefined,
    salaryCurrency: data.salaryCurrency || undefined,
    responsibilities: data.responsibilities || undefined,
    requirements: data.requirements || undefined,
    companyDescription: data.companyDescription || undefined,
    companySize: data.companySize || undefined,
    companyFounded: data.companyFounded || undefined,
    companyWebsite: data.companyWebsite || undefined,
    companyLogoUrl: data.companyLogoUrl || undefined,
  };
};

/**
 * Creates a new job posting.
 */
export const createJobPosting = async (
  data: Omit<JobPosting, "id" | "createdAt">
): Promise<JobPosting> => {
  const now = new Date();
  const docRef = await db.collection(JOBS_COLLECTION).add({
    ...data,
    createdAt: now,
  });

  return {
    id: docRef.id,
    ...data,
    createdAt: now,
  };
};

const SEED_JOBS: Omit<JobPosting, "id" | "createdAt">[] = [
  {
    companyName: "CoreBackend PH",
    title: "Backend Developer",
    description: "Develop REST APIs for business workflows using Node.js and Express.",
    requiredSkills: ["Node.js", "Communication"],
    roleLevel: "Junior",
    industry: "Software",
    location: "Quezon City, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 50000,
    salaryMax: 70000,
    salaryCurrency: "PHP"
  },
  {
    companyName: "CoreBackend PH",
    title: "Full Stack Developer",
    description: "Build web features end-to-end across React UI and Node.js APIs.",
    requiredSkills: ["Node.js", "React", "Communication"],
    roleLevel: "Junior",
    industry: "Software",
    location: "Quezon City, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 55000,
    salaryMax: 78000,
    salaryCurrency: "PHP"
  },
  {
    companyName: "API Forge Labs",
    title: "Backend Developer",
    description: "Implement and maintain production-grade API endpoints and integrations.",
    requiredSkills: ["Node.js", "Express", "Communication"],
    roleLevel: "Junior",
    industry: "SaaS",
    location: "Makati City, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 52000,
    salaryMax: 76000,
    salaryCurrency: "PHP"
  },
  {
    companyName: "API Forge Labs",
    title: "Full Stack Developer",
    description: "Deliver product modules in React and backend APIs in Node.js.",
    requiredSkills: ["Node.js", "React", "PostgreSQL", "Communication"],
    roleLevel: "Junior",
    industry: "SaaS",
    location: "Pasig City, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 56000,
    salaryMax: 82000,
    salaryCurrency: "PHP"
  },
  {
    companyName: "ResumeMatch Systems",
    title: "Backend Developer",
    description: "Create maintainable API layers for candidate and job data workflows.",
    requiredSkills: ["Node.js", "Express", "PostgreSQL", "Communication"],
    roleLevel: "Junior",
    industry: "HR Tech",
    location: "Taguig, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 58000,
    salaryMax: 85000,
    salaryCurrency: "PHP"
  },
  {
    companyName: "ResumeMatch Systems",
    title: "Full Stack Developer",
    description: "Build recruiter dashboards and backend features for matching workflows.",
    requiredSkills: ["Node.js", "React", "TypeScript", "Communication"],
    roleLevel: "Junior",
    industry: "HR Tech",
    location: "Taguig, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 60000,
    salaryMax: 86000,
    salaryCurrency: "PHP"
  },
  {
    companyName: "DevBridge Technologies",
    title: "Backend Developer",
    description: "Develop API endpoints and optimize backend service performance.",
    requiredSkills: ["Node.js", "PostgreSQL", "Communication"],
    roleLevel: "Junior",
    industry: "FinTech",
    location: "Mandaluyong City, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 56000,
    salaryMax: 80000,
    salaryCurrency: "PHP"
  },
  {
    companyName: "DevBridge Technologies",
    title: "Full Stack Developer",
    description: "Implement business features from React UI to Node.js APIs.",
    requiredSkills: ["Node.js", "React", "PostgreSQL", "Communication"],
    roleLevel: "Junior",
    industry: "FinTech",
    location: "Mandaluyong City, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 58000,
    salaryMax: 84000,
    salaryCurrency: "PHP"
  },
  {
    companyName: "ProjectPulse PH",
    title: "Backend Developer",
    description: "Build robust API services supporting project and team collaboration features.",
    requiredSkills: ["Node.js", "Express", "TypeScript", "Communication"],
    roleLevel: "Junior",
    industry: "Project Management",
    location: "Quezon City, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 54000,
    salaryMax: 79000,
    salaryCurrency: "PHP"
  },
  {
    companyName: "ProjectPulse PH",
    title: "Full Stack Developer",
    description: "Create user-facing modules and API backends for workflow automation.",
    requiredSkills: ["Node.js", "React", "Express", "Communication"],
    roleLevel: "Junior",
    industry: "Project Management",
    location: "Quezon City, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 56000,
    salaryMax: 83000,
    salaryCurrency: "PHP"
  },
  {
    companyName: "DataFlow Commerce",
    title: "Backend Developer",
    description: "Develop checkout and catalog APIs using Node.js and PostgreSQL.",
    requiredSkills: ["Node.js", "PostgreSQL", "Communication"],
    roleLevel: "Junior",
    industry: "E-commerce",
    location: "Pasig City, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 53000,
    salaryMax: 79000,
    salaryCurrency: "PHP"
  },
  {
    companyName: "DataFlow Commerce",
    title: "Full Stack Developer",
    description: "Build merchant dashboards and backend APIs for order lifecycle features.",
    requiredSkills: ["Node.js", "React", "PostgreSQL", "Communication"],
    roleLevel: "Junior",
    industry: "E-commerce",
    location: "Pasig City, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 56000,
    salaryMax: 82000,
    salaryCurrency: "PHP"
  },
  {
    companyName: "SkillTrack Education",
    title: "Backend Developer",
    description: "Develop scalable APIs for online learning modules and reporting.",
    requiredSkills: ["Node.js", "Express", "PostgreSQL", "Communication"],
    roleLevel: "Junior",
    industry: "EdTech",
    location: "Manila, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 52000,
    salaryMax: 76000,
    salaryCurrency: "PHP"
  },
  {
    companyName: "SkillTrack Education",
    title: "Full Stack Developer",
    description: "Build learning portal features with React frontend and Node.js backend.",
    requiredSkills: ["Node.js", "React", "TypeScript", "Communication"],
    roleLevel: "Junior",
    industry: "EdTech",
    location: "Manila, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 54000,
    salaryMax: 79000,
    salaryCurrency: "PHP"
  },
  {
    companyName: "MatchReady Innovations",
    title: "Backend Developer",
    description: "Build and maintain hiring workflow APIs with Node.js and Express.",
    requiredSkills: ["Node.js", "Express", "Communication"],
    roleLevel: "Junior",
    industry: "HR Tech",
    location: "Quezon City, PH",
    jobType: "Full-time",
    workMode: "Hybrid",
    salaryMin: 52000,
    salaryMax: 76000,
    salaryCurrency: "PHP"
  }
];

const buildSeedKey = (job: Omit<JobPosting, "id" | "createdAt">) =>
  `${job.companyName.trim().toLowerCase()}::${job.title.trim().toLowerCase()}`;

/**
 * Seeds the jobPostings collection if it's empty.
 * Called on server startup to ensure demo data is available.
 */
export const seedJobPostings = async (): Promise<void> => {
  logger.info("Syncing job postings collection with seed catalog...");
  const snapshot = await db.collection(JOBS_COLLECTION).get();
  const existingDocsByKey = new Map<string, FirebaseFirestore.QueryDocumentSnapshot>();
  for (const doc of snapshot.docs) {
    const data = doc.data();
    const key = `${String(data.companyName ?? "").trim().toLowerCase()}::${String(data.title ?? "").trim().toLowerCase()}`;
    if (key !== "::") {
      existingDocsByKey.set(key, doc);
    }
  }

  const expectedKeys = new Set(SEED_JOBS.map((job) => buildSeedKey(job)));
  const batch = db.batch();
  const now = new Date();
  let upserted = 0;
  let deleted = 0;

  for (const job of SEED_JOBS) {
    const key = buildSeedKey(job);
    const existing = existingDocsByKey.get(key);
    const docRef = existing ? existing.ref : db.collection(JOBS_COLLECTION).doc();
    batch.set(docRef, { ...job, createdAt: now });
    upserted += 1;
  }

  for (const doc of snapshot.docs) {
    const data = doc.data();
    const key = `${String(data.companyName ?? "").trim().toLowerCase()}::${String(data.title ?? "").trim().toLowerCase()}`;
    if (!expectedKeys.has(key)) {
      batch.delete(doc.ref);
      deleted += 1;
    }
  }

  await batch.commit();
  logger.success(
    `Job seed sync complete — upserted ${upserted} jobs, deleted ${deleted} extra jobs, total target ${SEED_JOBS.length}`
  );
};

/**
 * Force re-seeds the jobPostings collection.
 * Deletes all existing docs and inserts fresh seed data.
 * Useful when the seed data schema has changed.
 */
export const reseedJobPostings = async (): Promise<void> => {
  await seedJobPostings();
  logger.success(`Re-seeded ${SEED_JOBS.length} job postings successfully`);
};

export const jobService = {
  getAllJobPostings,
  getJobPostingById,
  createJobPosting,
  seedJobPostings,
  reseedJobPostings,
};
