import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Express } from "express";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { env } from "../app/config/env.js";
import { firestore } from "../app/config/firebase.js";
import { BadRequestError } from "../shared/errors/bad-request.error.js";
import type {
  ApplicantCertification,
  ApplicantProfile,
  ApplicantProject,
  ApplicantSoftSkill,
  ApplicantTechnicalSkill,
  ApplicantWorkExperience
} from "../features/users/users.types.js";
import { normalizeCertificationsWorkflow } from "../features/ai/adk/workflows/normalize-certifications.workflow.js";
import { resumeService } from "./resume.service.js";
import { jobService } from "./job.service.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "../..");
const geminiClient = new GoogleGenAI({
  apiKey: env.GEMINI_API_KEY.trim()
});

const SOFT_SKILL_VOCABULARY = [
  "Communication",
  "Teamwork",
  "Leadership",
  "Problem Solving",
  "Adaptability",
  "Critical Thinking",
  "Time Management",
  "Collaboration",
  "Creativity"
] as const;

const CERTIFICATION_VOCABULARY = [
  "AWS Certified Cloud Practitioner",
  "AWS Certified Solutions Architect",
  "Microsoft Azure Fundamentals",
  "Google Associate Cloud Engineer",
  "Cisco CCNA",
  "CompTIA Security+",
  "CompTIA A+",
  "Certified Kubernetes Application Developer",
  "Professional Scrum Master I",
  "Oracle Certified Professional Java Programmer"
] as const;

const LEARNING_RESOURCE_MAP: Record<string, { title: string; provider: string; url: string; type: string }> = {
  React: {
    title: "React Foundations",
    provider: "React Docs",
    url: "https://react.dev/learn",
    type: "skill"
  },
  TypeScript: {
    title: "TypeScript Handbook",
    provider: "TypeScript",
    url: "https://www.typescriptlang.org/docs/",
    type: "skill"
  },
  Python: {
    title: "Python for Everybody",
    provider: "Coursera",
    url: "https://www.coursera.org/specializations/python",
    type: "skill"
  },
  SQL: {
    title: "SQLBolt",
    provider: "SQLBolt",
    url: "https://sqlbolt.com/",
    type: "skill"
  },
  "Problem Solving": {
    title: "Problem Solving Techniques",
    provider: "Coursera",
    url: "https://www.coursera.org/learn/creative-problem-solving",
    type: "soft-skill"
  },
  Communication: {
    title: "Improving Communication Skills",
    provider: "Coursera",
    url: "https://www.coursera.org/learn/wharton-communication-skills",
    type: "soft-skill"
  },
  "AWS Certified Cloud Practitioner": {
    title: "AWS Cloud Practitioner Essentials",
    provider: "AWS Skill Builder",
    url: "https://explore.skillbuilder.aws/",
    type: "certification"
  },
  "CompTIA Security+": {
    title: "CompTIA Security+ Prep",
    provider: "Professor Messer",
    url: "https://www.professormesser.com/security-plus/sy0-701/sy0-701-video/security-plus-training-course/",
    type: "certification"
  }
};

type ExtractProfileInput = {
  userId: string;
  resumeText?: string;
  resumeUrl?: string;
  useAiCertNormalization?: boolean;
};

type MatchQuery = {
  userId: string;
  topK?: number;
  desiredJobTitle?: string;
  workSetup?: string;
  employmentType?: string;
};

type ExtractProfileFromDocumentInput = {
  userId: string;
  file: Express.Multer.File;
  useAiCertNormalization?: boolean;
};

type ExtractCertificationsFromDocumentInput = {
  userId: string;
  file: Express.Multer.File;
};

const extractedCertificationsSchema = z.object({
  certifications: z.array(
    z.object({
      name: z.string().trim().min(1),
      issuingOrganization: z.string().trim().min(1).optional(),
      dateObtained: z.string().trim().min(1).optional(),
      expiryDate: z.string().trim().min(1).optional()
    })
  )
});

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toTitleCase = (value: string) =>
  value
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => token.charAt(0).toUpperCase() + token.slice(1).toLowerCase())
    .join(" ");

const uniqueNormalized = (values: string[]) => {
  const seen = new Map<string, string>();
  for (const value of values) {
    const trimmed = value.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, trimmed);
    }
  }
  return [...seen.values()];
};

const pickTechnicalSkillLevel = (text: string, skill: string): ApplicantTechnicalSkill["proficiencyLevel"] => {
  const skillRegex = new RegExp(`(?:advanced|expert|senior|strong)\\s+${escapeRegExp(skill)}`, "i");
  if (skillRegex.test(text)) return "Advanced";
  const beginnerRegex = new RegExp(`(?:beginner|basic|familiar with)\\s+${escapeRegExp(skill)}`, "i");
  if (beginnerRegex.test(text)) return "Beginner";
  return "Intermediate";
};

const inferYearsForSkill = (text: string, skill: string): number | undefined => {
  const regex = new RegExp(`(\\d{1,2})\\+?\\s*(?:years|yrs)[^\\n\\.]{0,40}${escapeRegExp(skill)}`, "i");
  const reversedRegex = new RegExp(`${escapeRegExp(skill)}[^\\n\\.]{0,40}(\\d{1,2})\\+?\\s*(?:years|yrs)`, "i");
  const match = text.match(regex) ?? text.match(reversedRegex);
  if (!match) return undefined;
  const years = Number(match[1]);
  return Number.isFinite(years) ? years : undefined;
};

const extractCertificationPhrases = (text: string) => {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return uniqueNormalized(
    lines.filter((line) => /(certification|certificate|certified|ccna|aws|azure|scrum|comptia|oracle)/i.test(line))
  );
};

const normalizeCertificationName = (phrase: string) => {
  const found = CERTIFICATION_VOCABULARY.find((item) => phrase.toLowerCase().includes(item.toLowerCase()));
  return found ?? toTitleCase(phrase.replace(/[-•]/g, " "));
};

const extractBasicInfo = (text: string) => {
  const nonEmptyLines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? "";
  const phone = text.match(/(\+?\d[\d\s\-()]{7,}\d)/)?.[0];
  const linkedin = text.match(/https?:\/\/(?:www\.)?linkedin\.com\/[^\s)]+/i)?.[0];
  const github = text.match(/https?:\/\/(?:www\.)?github\.com\/[^\s)]+/i)?.[0];
  const portfolio = text.match(/https?:\/\/(?!www\.linkedin\.com|www\.github\.com)[^\s)]+/i)?.[0];
  const fullName =
    nonEmptyLines.find((line) => !/@/.test(line) && /^[A-Za-z][A-Za-z .,'-]{2,}$/.test(line)) ??
    "Applicant";

  return {
    fullName,
    email,
    phone,
    links: {
      linkedin,
      github,
      portfolio
    }
  };
};

const extractDesiredJobTitles = (text: string) => {
  const matches = [
    ...text.matchAll(/(?:desired|target|applying for|seeking)\s+(?:job title|role)?[:\-]?\s*([A-Za-z0-9 /&.-]{3,80})/gi)
  ]
    .map((match) => match[1]?.trim())
    .filter(Boolean) as string[];

  return uniqueNormalized(matches);
};

const extractTechnicalSkills = (text: string, knownSkills: string[]): ApplicantTechnicalSkill[] => {
  const matches = knownSkills.filter((skill) => new RegExp(`(^|[^A-Za-z])${escapeRegExp(skill)}([^A-Za-z]|$)`, "i").test(text));
  return matches.map((skill) => ({
    name: skill,
    proficiencyLevel: pickTechnicalSkillLevel(text, skill),
    yearsOfExperience: inferYearsForSkill(text, skill)
  }));
};

const extractSoftSkills = (text: string): ApplicantSoftSkill[] => {
  return SOFT_SKILL_VOCABULARY.filter((skill) =>
    new RegExp(escapeRegExp(skill), "i").test(text.replace(/problem[-\s]?solving/gi, "Problem Solving"))
  ).map((skill) => ({ name: skill }));
};

const extractWorkExperience = (text: string): ApplicantWorkExperience[] => {
  const sections = text.split(/\r?\n\r?\n/);
  const candidateSections = sections.filter((section) =>
    /(experience|worked|developer|engineer|intern|analyst|designer)/i.test(section)
  );

  return candidateSections.slice(0, 5).map((section) => {
    const lines = section.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const titleLine = lines[0] ?? "Experience";
    const companyLine = lines[1] ?? "Company";
    const technologies = uniqueNormalized(
      (section.match(/\b[A-Z][A-Za-z0-9.+#/-]{1,20}\b/g) ?? []).filter((token) => token.length > 2)
    ).slice(0, 8);

    return {
      jobTitle: titleLine.slice(0, 160),
      companyName: companyLine.slice(0, 160),
      startDate: "Unknown",
      responsibilities: lines.slice(2, 7),
      toolsAndTechnologiesUsed: technologies
    };
  });
};

const extractProjects = (text: string): ApplicantProject[] => {
  const sections = text.split(/\r?\n\r?\n/);
  return sections
    .filter((section) => /(project|capstone|portfolio|thesis)/i.test(section))
    .slice(0, 4)
    .map((section) => {
      const lines = section.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
      return {
        projectTitle: lines[0] ?? "Project",
        description: lines.slice(1).join(" ").slice(0, 1200) || "Project experience",
        technologiesUsed: uniqueNormalized(
          (section.match(/\b[A-Z][A-Za-z0-9.+#/-]{1,20}\b/g) ?? []).filter((token) => token.length > 2)
        ).slice(0, 8),
        link: section.match(/https?:\/\/[^\s)]+/i)?.[0]
      };
    });
};

const readResumeText = async (resumeUrl?: string, resumeText?: string) => {
  if (resumeText?.trim()) {
    return { source: "text" as const, text: resumeText.trim() };
  }

  if (!resumeUrl?.trim()) {
    throw new BadRequestError("Either resumeText or resumeUrl is required");
  }

  let filename: string;
  try {
    const parsed = new URL(resumeUrl);
    filename = parsed.pathname.split("/").pop() ?? "";
  } catch {
    filename = resumeUrl.split("/").pop() ?? "";
  }

  if (!filename) {
    throw new BadRequestError("Invalid resumeUrl");
  }

  const filePath = path.join(PROJECT_ROOT, "uploads", "resumes", filename);
  const buffer = await fs.readFile(filePath);
  const extracted = await resumeService.extractTextFromPdf(buffer);

  if (!extracted.trim()) {
    throw new BadRequestError("Resume PDF contained no extractable text");
  }

  return { source: "pdf" as const, text: extracted.trim() };
};

const buildApplicantProfileFromText = async ({
  text,
  userId,
  useAiCertNormalization
}: {
  text: string;
  userId: string;
  useAiCertNormalization?: boolean;
}) => {
  const jobs = await jobService.getAllJobPostings();
  const knownSkills = uniqueNormalized(jobs.flatMap((job: { requiredSkills?: string[] }) => job.requiredSkills ?? []));
  const technical = extractTechnicalSkills(text, knownSkills);
  const soft = extractSoftSkills(text);
  const certifications = await extractCertificationsFromText(text, userId, useAiCertNormalization);

  const candidateProfile: ApplicantProfile = {
    basicInfo: extractBasicInfo(text),
    targetJob: {
      desiredJobTitles: extractDesiredJobTitles(text)
    },
    skills: { technical, soft },
    certifications,
    workExperience: extractWorkExperience(text),
    education: [],
    projects: extractProjects(text)
  };

  return {
    normalizedByAi: useAiCertNormalization === true && certifications.length > 0,
    candidateProfile
  };
};

const extractCertificationsFromText = async (
  text: string,
  userId: string,
  useAiCertNormalization = false
): Promise<ApplicantCertification[]> => {
  const rawCertificationPhrases = extractCertificationPhrases(text);
  let normalizedMatches = rawCertificationPhrases.map((rawText) => ({
    rawText,
    canonicalName: normalizeCertificationName(rawText)
  }));

  if (useAiCertNormalization) {
    try {
      const aiResult = await normalizeCertificationsWorkflow(
        {
          phrases: rawCertificationPhrases,
          canonicalNames: [...CERTIFICATION_VOCABULARY]
        },
        { userId }
      );

      normalizedMatches = rawCertificationPhrases.map((rawText) => {
        const matched = aiResult.matches.find((item) => item.rawText.toLowerCase() === rawText.toLowerCase());
        return {
          rawText,
          canonicalName: matched?.canonicalName ?? normalizeCertificationName(rawText)
        };
      });
    } catch {
      // Deterministic fallback remains intentional.
    }
  }

  return uniqueNormalized(normalizedMatches.map((item) => item.canonicalName ?? item.rawText)).map((name) => ({
    name
  }));
};

const parseCertificationExtractionResponse = (rawText: string | undefined) => {
  if (!rawText?.trim()) {
    return [];
  }

  const parsed = extractedCertificationsSchema.parse(JSON.parse(rawText));
  return uniqueNormalized(parsed.certifications.map((item) => item.name)).map((name) => {
    const matched = parsed.certifications.find((item) => item.name.trim().toLowerCase() === name.toLowerCase());
    return {
      name,
      issuingOrganization: matched?.issuingOrganization,
      dateObtained: matched?.dateObtained,
      expiryDate: matched?.expiryDate
    };
  });
};

const runCertificationDocumentExtraction = async (
  input: ExtractCertificationsFromDocumentInput
): Promise<ApplicantCertification[]> => {
  const response = await geminiClient.models.generateContent({
    model: env.GEMINI_MODEL,
    contents: [
      {
        inlineData: {
          mimeType: input.file.mimetype,
          data: input.file.buffer.toString("base64")
        }
      },
      {
        text:
          "Extract certifications from this uploaded certificate image or PDF. Return JSON only with a certifications array. Each item may include name, issuingOrganization, dateObtained, and expiryDate. Do not invent values."
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          certifications: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                issuingOrganization: { type: "string" },
                dateObtained: { type: "string" },
                expiryDate: { type: "string" }
              },
              required: ["name"]
            }
          }
        },
        required: ["certifications"]
      },
      temperature: 0.1
    }
  });

  return parseCertificationExtractionResponse(response.text);
};

const adaptLegacyApplicantProfile = (data: FirebaseFirestore.DocumentData): ApplicantProfile | null => {
  if (data.applicantProfile) {
    return data.applicantProfile as ApplicantProfile;
  }

  const legacySkills = Array.isArray(data.skills) ? data.skills : [];
  const legacyExperiences = Array.isArray(data.experiences) ? data.experiences : [];
  const legacyProjects = Array.isArray(data.projects) ? data.projects : [];
  const legacyEducation = Array.isArray(data.education) ? data.education : [];
  const socialLinks = data.socialLinks ?? {};

  if (
    !legacySkills.length &&
    !legacyExperiences.length &&
    !legacyProjects.length &&
    !legacyEducation.length &&
    !data.name &&
    !data.email
  ) {
    return null;
  }

  return {
    basicInfo: {
      fullName: data.name ?? data.displayName ?? "Applicant",
      email: data.email ?? "",
      links: {
        linkedin: socialLinks.linkedin,
        github: socialLinks.github
      }
    },
    skills: {
      technical: uniqueNormalized(legacySkills).map((name) => ({
        name,
        proficiencyLevel: "Intermediate" as const
      })),
      soft: []
    },
    certifications: [],
    workExperience: legacyExperiences.map((experience: any) => ({
      jobTitle: experience.role ?? "Experience",
      companyName: experience.company ?? "Company",
      startDate: `${experience.startMonth ?? ""} ${experience.startYear ?? ""}`.trim() || "Unknown",
      endDate: experience.isCurrent
        ? "Present"
        : `${experience.endMonth ?? ""} ${experience.endYear ?? ""}`.trim() || undefined,
      responsibilities: experience.description ? [experience.description] : [],
      toolsAndTechnologiesUsed: Array.isArray(experience.skillsUsed) ? experience.skillsUsed : []
    })),
    education: legacyEducation.map((education: any) => ({
      degree: education.degree ?? education.institution ?? "Education",
      schoolName: education.schoolName ?? education.institution ?? "School",
      yearGraduated: education.year ?? education.schoolYear
    })),
    projects: legacyProjects.map((project: any) => ({
      projectTitle: project.name ?? project.title ?? "Project",
      description: project.description ?? "",
      technologiesUsed: project.techStack ?? [],
      role: project.role,
      link: project.link
    }))
  };
};

const getUserDoc = async (userId: string) => {
  const doc = await firestore.collection("users").doc(userId).get();
  if (!doc.exists) {
    throw new BadRequestError("User not found");
  }

  return doc.data() ?? {};
};

const getCanonicalSkillRequirements = (job: any) => {
  const softVocabulary = new Set(SOFT_SKILL_VOCABULARY.map((skill) => skill.toLowerCase()));

  let technical: Array<{ name: string; minYears?: number }> = [];
  let soft: string[] = [];

  if (Array.isArray(job.skillRequirements?.technical) && job.skillRequirements.technical.length > 0) {
    technical = job.skillRequirements.technical;
  } else {
    const requiredSkills = Array.isArray(job.requiredSkills) ? job.requiredSkills : [];
    const fallbackSoft = requiredSkills.filter((name: string) => softVocabulary.has(String(name).toLowerCase()));
    const fallbackTechnical = requiredSkills.filter(
      (name: string) => !softVocabulary.has(String(name).toLowerCase())
    );

    technical = fallbackTechnical.map((name: string) => ({ name, minYears: undefined }));
    soft = fallbackSoft;
  }

  if (Array.isArray(job.skillRequirements?.soft)) {
    soft = job.skillRequirements.soft;
  }

  const certifications = Array.isArray(job.preferredCertifications) ? job.preferredCertifications : [];

  return { technical, soft, certifications };
};

const scoreResponsibilityCoverage = (
  responsibilities: string[],
  workExperience: ApplicantWorkExperience[],
  projects: ApplicantProject[]
) => {
  if (responsibilities.length === 0) {
    return { covered: 0, total: 0, percent: 0 };
  }

  const corpus = `${workExperience.flatMap((item) => item.responsibilities).join(" ")} ${projects
    .map((item) => item.description)
    .join(" ")}`.toLowerCase();
  const covered = responsibilities.filter((item) => {
    const tokens = item
      .toLowerCase()
      .split(/[^a-z0-9+#.]+/)
      .filter((token) => token.length > 4);
    return tokens.some((token) => corpus.includes(token));
  }).length;

  return {
    covered,
    total: responsibilities.length,
    percent: Math.round((covered / responsibilities.length) * 100)
  };
};

export const extractApplicantProfile = async (input: ExtractProfileInput) => {
  const { text, source } = await readResumeText(input.resumeUrl, input.resumeText);
  const { normalizedByAi, candidateProfile } = await buildApplicantProfileFromText({
    text,
    userId: input.userId,
    useAiCertNormalization: input.useAiCertNormalization
  });

  return {
    source,
    normalizedByAi,
    candidateProfile
  };
};

export const extractApplicantProfileFromText = async (input: {
  userId: string;
  resumeText: string;
  useAiCertNormalization?: boolean;
}) => {
  if (!input.resumeText.trim()) {
    throw new BadRequestError("resumeText is required");
  }

  const { normalizedByAi, candidateProfile } = await buildApplicantProfileFromText({
    text: input.resumeText.trim(),
    userId: input.userId,
    useAiCertNormalization: input.useAiCertNormalization
  });

  return {
    source: "text" as const,
    normalizedByAi,
    candidateProfile
  };
};

export const extractApplicantProfileFromDocument = async (input: ExtractProfileFromDocumentInput) => {
  if (input.file.mimetype !== "application/pdf") {
    throw new BadRequestError("Only PDF files are allowed for resume-based profile creation");
  }

  const extracted = await resumeService.extractTextFromPdf(input.file.buffer);
  if (!extracted.trim()) {
    throw new BadRequestError("Resume PDF contained no extractable text");
  }

  const { normalizedByAi, candidateProfile } = await buildApplicantProfileFromText({
    text: extracted.trim(),
    userId: input.userId,
    useAiCertNormalization: input.useAiCertNormalization
  });

  return {
    source: "pdf" as const,
    normalizedByAi,
    candidateProfile
  };
};

export const extractCertificationsFromDocument = async (
  input: ExtractCertificationsFromDocumentInput
): Promise<ApplicantCertification[]> => {
  try {
    const extractedByAi = await runCertificationDocumentExtraction(input);
    if (extractedByAi.length > 0) {
      return extractedByAi;
    }
  } catch {
    // Fall through to PDF text extraction where possible.
  }

  if (input.file.mimetype === "application/pdf") {
    const extractedText = await resumeService.extractTextFromPdf(input.file.buffer);
    return extractCertificationsFromText(extractedText, input.userId, true);
  }

  return [];
};

export const getJobMatchesForUser = async (query: MatchQuery) => {
  const userData = await getUserDoc(query.userId);
  const applicantProfile = adaptLegacyApplicantProfile(userData);
  if (!applicantProfile) {
    throw new BadRequestError("Applicant profile is required before matching");
  }

  const jobs = await jobService.getAllJobPostings();
  const scoredJobs = jobs;

  const technicalSkills = new Map(
    applicantProfile.skills.technical.map((skill) => [skill.name.toLowerCase(), skill])
  );
  const softSkills = new Set(applicantProfile.skills.soft.map((skill) => skill.name.toLowerCase()));
  const certifications = new Set(applicantProfile.certifications.map((item) => item.name.toLowerCase()));

  const matches = scoredJobs.map((job: any) => {
    const { technical, soft, certifications: preferredCertifications } = getCanonicalSkillRequirements(job);

    const matchedTechnical = technical
      .filter((required: any) => technicalSkills.has(String(required.name).toLowerCase()))
      .map((required: any) => String(required.name));
    const missingTechnical = technical
      .filter((required: any) => !technicalSkills.has(String(required.name).toLowerCase()))
      .map((required: any) => String(required.name));
    const matchedSoft = soft.filter((required: string) => softSkills.has(required.toLowerCase()));
    const missingSoft = soft.filter((required: string) => !softSkills.has(required.toLowerCase()));

    const totalRequiredSkills = technical.length + soft.length;
    const totalMatchedSkills = matchedTechnical.length + matchedSoft.length;
    const skillCoveragePercent =
      totalRequiredSkills === 0 ? 0 : Math.round((totalMatchedSkills / totalRequiredSkills) * 100);

    const experienceFit = technical.reduce(
      (acc: { met: string[]; belowRequired: string[]; unknownYears: string[] }, required: any) => {
        const stored = technicalSkills.get(String(required.name).toLowerCase());
        if (!stored) return acc;

        if (required.minYears === undefined) {
          acc.met.push(String(required.name));
          return acc;
        }

        if (stored.yearsOfExperience === undefined) {
          acc.unknownYears.push(String(required.name));
          return acc;
        }

        if (stored.yearsOfExperience >= required.minYears) {
          acc.met.push(String(required.name));
        } else {
          acc.belowRequired.push(String(required.name));
        }
        return acc;
      },
      { met: [], belowRequired: [], unknownYears: [] }
    );

    const certificationFit = {
      matchedPreferred: preferredCertifications.filter((name: string) => certifications.has(name.toLowerCase())),
      missingPreferred: preferredCertifications.filter((name: string) => !certifications.has(name.toLowerCase()))
    };

    const responsibilityCoverage = scoreResponsibilityCoverage(
      job.responsibilities ?? [],
      applicantProfile.workExperience,
      applicantProfile.projects
    );

    const matchScore = skillCoveragePercent;

    const requiredSkills = [...technical.map((item: any) => item.name), ...soft];
    const matchReason =
      matchedTechnical.length || matchedSoft.length
        ? `Matched ${[...matchedTechnical, ...matchedSoft].slice(0, 3).join(", ")}${
            matchedTechnical.length + matchedSoft.length > 3 ? ", and more" : ""
          }.`
        : "Recommended from your profile even though direct skill overlap is still limited.";

    return {
      id: job.id,
      jobPostingId: job.id,
      title: job.title,
      companyName: job.companyName,
      description: job.description,
      roleLevel: job.roleLevel,
      industry: job.industry,
      location: job.location,
      jobType: job.jobType,
      workMode: job.workMode,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      salaryCurrency: job.salaryCurrency,
      responsibilities: job.responsibilities ?? [],
      requirements: job.requirements ?? [],
      createdAt: job.createdAt,
      requiredSkills,
      matchedSkills: [...matchedTechnical, ...matchedSoft],
      missingSkills: [...missingTechnical, ...missingSoft],
      matchScore,
      matchReason,
      scoreBreakdown: {
        skills: skillCoveragePercent
      },
      experienceFit,
      certificationFit,
      responsibilityCoverage
    };
  });

  const sortedMatches = matches.sort((a: { matchScore: number }, b: { matchScore: number }) => b.matchScore - a.matchScore);
  return query.topK ? sortedMatches.slice(0, query.topK) : sortedMatches;
};

export const getLearningRecommendations = async (missingSkills: string[], missingCertifications: string[] = []) => {
  const requested = uniqueNormalized([...missingSkills, ...missingCertifications]);
  return requested.map((item) => ({
    skillOrCertification: item,
    ...(LEARNING_RESOURCE_MAP[item] ?? {
      title: `Learn ${item}`,
      provider: "Curated Resource",
      url: `https://www.google.com/search?q=${encodeURIComponent(`learn ${item}`)}`,
      type: "skill"
    })
  }));
};

export const mvpMatchingService = {
  extractApplicantProfile,
  extractApplicantProfileFromDocument,
  extractApplicantProfileFromText,
  extractCertificationsFromDocument,
  getJobMatchesForUser,
  getLearningRecommendations
};
