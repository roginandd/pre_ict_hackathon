import { db } from "../../../config/firebase.js";
import { logger } from "../../../utils/logger.js";
import type { JobPosting } from "../types/index.js";

const COLLECTION = "jobPostings";

class JobPostingService {
  /**
   * Fetch a single job posting by ID.
   */
  async getById(id: string): Promise<JobPosting | null> {
    try {
      const doc = await db.collection(COLLECTION).doc(id).get();
      if (!doc.exists) {
        logger.warn(`Job posting not found: ${id}`);
        return null;
      }

      const data = doc.data()!;
      return {
        id: doc.id,
        companyName: data.companyName ?? "",
        title: data.title ?? "",
        roleLevel: data.roleLevel ?? "mid",
        industry: data.industry ?? "",
        description: data.description ?? "",
        requiredSkills: data.requiredSkills ?? [],
        createdAt: data.createdAt?.toDate?.() ?? new Date(),
      };
    } catch (error) {
      logger.error(`Failed to fetch job posting ${id}:`, error);
      throw error;
    }
  }

  /**
   * List all available job postings (summary only).
   */
  async listAll(): Promise<JobPosting[]> {
    try {
      const snapshot = await db.collection(COLLECTION).orderBy("createdAt", "desc").get();

      return snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          companyName: data.companyName ?? "",
          title: data.title ?? "",
          roleLevel: data.roleLevel ?? "mid",
          industry: data.industry ?? "",
          description: data.description ?? "",
          requiredSkills: data.requiredSkills ?? [],
          createdAt: data.createdAt?.toDate?.() ?? new Date(),
        };
      });
    } catch (error) {
      logger.error("Failed to list job postings:", error);
      throw error;
    }
  }
}

export const jobPostingService = new JobPostingService();
