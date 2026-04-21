// @ts-nocheck
// ─────────────────────────────────────────────────────────────
// Resume Service
// Orchestrates the Resume Builder and HR Reviewer agents,
// handles PDF generation via Puppeteer, and manages resume
// persistence + file uploads.
// ─────────────────────────────────────────────────────────────
import { InMemorySessionService, Runner } from "@google/adk";
import { logger } from "../utils/logger.js";
import { resumeAgent, ResumeOutputSchema } from "../agents/resume.js";
import type { ResumeOutput } from "../agents/resume.js";
import { hrReviewerAgent, HrReviewOutputSchema } from "../agents/hr-reviewer.js";
import type { HrReviewOutput } from "../agents/hr-reviewer.js";
import { authService } from "./auth.service.js";
import { jobService } from "./job.service.js";
import { db } from "../config/firebase.js";
import { config } from "../config/env.js";
import type { User, ResumeDataServer } from "../types/index.js";

// ─────────────────────────────────────────────────────────────
// Resume Content Generation
// ─────────────────────────────────────────────────────────────

/**
 * Builds the user message that feeds into the resume agent.
 */
const buildResumePrompt = (user: User): string => {
  const experiences = user.experiences ?? [];
  const experiencesFormatted =
    experiences.length > 0
      ? experiences
          .map(
            (exp) =>
              `- Role: ${exp.role}\n  Company: ${exp.company}\n  Period: ${exp.startMonth} ${exp.startYear} — ${exp.isCurrent ? "Present" : `${exp.endMonth} ${exp.endYear}`}\n  Description: ${exp.description}\n  Skills Used: [${(exp.skillsUsed ?? []).join(", ")}]`
          )
          .join("\n\n")
      : "No work experience listed.";

  const projects = user.projects ?? [];
  const projectsFormatted =
    projects.length > 0
      ? projects
          .map((proj) => {
            const techStack = proj.techStack ?? [];
            return (
              `- Name: ${proj.title}\n  Description: ${proj.description}\n  Tech Stack: [${techStack.join(", ")}]` +
              (proj.link ? `\n  Link: ${proj.link}` : "")
            );
          })
          .join("\n\n")
      : "";

  const education = user.education ?? [];
  const educationFormatted =
    education.length > 0
      ? education
          .map((edu) => `- Institution: ${edu.institution}\n  Address: ${edu.address}\n  School Year: ${edu.schoolYear}`)
          .join("\n\n")
      : "No education listed.";

  const socialLinks = user.socialLinks ?? {};
  const socialsFormatted = Object.entries(socialLinks)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join(", ");

  return `## CANDIDATE DATA

**Name:** ${user.name}
**Email:** ${user.email}${socialsFormatted ? `\n**Socials:** ${socialsFormatted}` : ""}

## SKILLS
[${(user.skills ?? []).join(", ")}]

## EDUCATION
${educationFormatted}

## WORK EXPERIENCE
${experiencesFormatted}
${projectsFormatted ? `\n## PROJECTS\n${projectsFormatted}` : ""}

Generate a complete Harvard-format resume for this candidate. Rewrite all experience descriptions into polished, achievement-oriented bullet points. ${projectsFormatted ? "Include the projects section with achievement-oriented highlights generated from the description and tech stack." : ""} Use bracketed placeholders only for truly missing data (phone, address).`;
};

/**
 * Generates structured resume content using the Resume Builder agent.
 */
export const generateResumeContent = async (userId: string): Promise<ResumeOutput> => {
  const user = await authService.getUserById(userId);
  if (!user) {
    throw new Error(`User ${userId} not found`);
  }

  logger.info(`Generating resume content for user ${userId} (${user.name})`);

  const sessionService = new InMemorySessionService();
  const session = await sessionService.createSession({
    appName: "ccs_days_resume",
    userId,
  });

  const runner = new Runner({
    agent: resumeAgent,
    appName: "ccs_days_resume",
    sessionService,
  });

  const userMessage = buildResumePrompt(user);

  let stateOutput: unknown = null;
  let responseText = "";

  const run = runner.runAsync({
    userId,
    sessionId: session.id,
    newMessage: {
      role: "user",
      parts: [{ text: userMessage }],
    },
  });

  for await (const event of run) {
    if (event.author === "user") continue;

    if (event.actions?.stateDelta?.resume_output) {
      stateOutput = event.actions.stateDelta.resume_output;
    }

    if (event.content?.parts) {
      for (const part of event.content.parts) {
        if (part.text) responseText += part.text;
      }
    }
  }

  let rawParsed: unknown;

  if (stateOutput) {
    rawParsed = typeof stateOutput === "string" ? JSON.parse(stateOutput) : stateOutput;
  } else if (responseText) {
    let cleanJson = responseText.trim();
    if (cleanJson.startsWith("```")) {
      cleanJson = cleanJson.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?\s*```$/, "");
    }
    rawParsed = JSON.parse(cleanJson);
  } else {
    throw new Error("Resume agent returned no usable response");
  }

  const validated = ResumeOutputSchema.parse(rawParsed);
  logger.success(`Resume content generated for user ${userId}`);
  return validated;
};

// ─────────────────────────────────────────────────────────────
// HR Resume Review
// ─────────────────────────────────────────────────────────────

/**
 * Builds the user message that feeds into the HR reviewer agent.
 */
const buildReviewPrompt = (
  resumeData: ResumeOutput,
  jobTitle: string,
  jobDescription: string,
  requiredSkills: string[],
  responsibilities: string[],
  requirements: string[]
): string => {
  const resumeText = `
## CANDIDATE RESUME

**Name:** ${resumeData.header.name}
**Email:** ${resumeData.header.email}

### Professional Summary
${resumeData.summary}

### Work Experience
${resumeData.experience
  .map(
    (exp) =>
      `**${exp.role}** at ${exp.company} (${exp.startDate} — ${exp.endDate})\n${exp.bullets.map((b) => `  • ${b}`).join("\n")}`
  )
  .join("\n\n")}

### Skills
[${resumeData.skills.join(", ")}]

### Education
${resumeData.education.map((edu) => `${edu.institution} — ${edu.degree} (${edu.year})`).join("\n")}
`;

  const jobText = `
## JOB POSTING

**Title:** ${jobTitle}
**Description:** ${jobDescription}
**Required Skills:** [${requiredSkills.join(", ")}]
${responsibilities.length > 0 ? `**Responsibilities:**\n${responsibilities.map((r) => `  • ${r}`).join("\n")}` : ""}
${requirements.length > 0 ? `**Requirements:**\n${requirements.map((r) => `  • ${r}`).join("\n")}` : ""}
`;

  return `${resumeText}\n---\n${jobText}\n\nAnalyze how well this resume matches the job posting. Provide a detailed review with score, strengths, weaknesses, actionable suggestions, and missing keywords.`;
};

/**
 * Reviews a resume against a specific job posting using the HR Reviewer agent.
 */
export const reviewResumeForJob = async (
  userId: string,
  resumeData: ResumeOutput,
  jobPostingId: string
): Promise<HrReviewOutput> => {
  const job = await jobService.getJobPostingById(jobPostingId);
  if (!job) {
    throw new Error(`Job posting ${jobPostingId} not found`);
  }

  logger.info(
    `HR reviewing resume for user ${userId} against job "${job.title}" (${jobPostingId})`
  );

  const sessionService = new InMemorySessionService();
  const session = await sessionService.createSession({
    appName: "ccs_days_hr_review",
    userId,
  });

  const runner = new Runner({
    agent: hrReviewerAgent,
    appName: "ccs_days_hr_review",
    sessionService,
  });

  const userMessage = buildReviewPrompt(
    resumeData,
    job.title,
    job.description,
    job.requiredSkills,
    job.responsibilities || [],
    job.requirements || []
  );

  let stateOutput: unknown = null;
  let responseText = "";

  const run = runner.runAsync({
    userId,
    sessionId: session.id,
    newMessage: {
      role: "user",
      parts: [{ text: userMessage }],
    },
  });

  for await (const event of run) {
    if (event.author === "user") continue;

    if (event.actions?.stateDelta?.hr_review_output) {
      stateOutput = event.actions.stateDelta.hr_review_output;
    }

    if (event.content?.parts) {
      for (const part of event.content.parts) {
        if (part.text) responseText += part.text;
      }
    }
  }

  let rawParsed: unknown;

  if (stateOutput) {
    rawParsed = typeof stateOutput === "string" ? JSON.parse(stateOutput) : stateOutput;
  } else if (responseText) {
    let cleanJson = responseText.trim();
    if (cleanJson.startsWith("```")) {
      cleanJson = cleanJson.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?\s*```$/, "");
    }
    rawParsed = JSON.parse(cleanJson);
  } else {
    throw new Error("HR reviewer agent returned no usable response");
  }

  const validated = HrReviewOutputSchema.parse(rawParsed);
  logger.success(`HR review complete for user ${userId}: score ${validated.overallScore}/100`);
  return validated;
};

// ─────────────────────────────────────────────────────────────
// PDF Generation
// ─────────────────────────────────────────────────────────────

/**
 * Returns true if a string is empty or is a bracketed placeholder like "[Your Phone Number]".
 */
const isMissing = (s: string | undefined | null): boolean =>
  !s || s.trim() === "" || /^\[.*\]$/.test(s.trim());

/**
 * Renders resume data into a Harvard-format HTML template.
 */
const buildResumeHtml = (data: ResumeOutput): string => {
  const experienceHtml = data.experience
    .map(
      (exp) => `
      <div class="experience-entry">
        <div class="exp-header">
          <div>
            <strong>${exp.company}</strong>${!isMissing(exp.location) ? ` — <em>${exp.location}</em>` : ""}
          </div>
          <div class="exp-date">${exp.startDate} — ${exp.endDate}</div>
        </div>
        <div class="exp-role"><em>${exp.role}</em></div>
        <ul>
          ${exp.bullets.map((b) => `<li>${b}</li>`).join("\n          ")}
        </ul>
      </div>`
    )
    .join("\n");

  // Filter out education entries that are entirely placeholder / empty
  const validEducation = (data.education ?? []).filter(
    (edu) => !isMissing(edu.institution) || !isMissing(edu.degree)
  );

  const educationHtml = validEducation
    .map(
      (edu) => `
      <div class="education-entry">
        <div class="edu-header">
          <strong>${edu.institution}</strong>
          ${!isMissing(edu.year) ? `<span class="edu-year">${edu.year}</span>` : ""}
        </div>
        ${!isMissing(edu.degree) ? `<div>${edu.degree}</div>` : ""}
        ${edu.details && edu.details.length > 0 ? `<ul>${edu.details.map((d) => `<li>${d}</li>`).join("")}</ul>` : ""}
      </div>`
    )
    .join("\n");

  const projectsHtml =
    data.projects && data.projects.length > 0
      ? data.projects
          .map(
            (proj) => `
      <div class="project-entry">
        <div class="proj-header">
          <strong>${proj.name}</strong>
          ${!isMissing(proj.link) ? `<a href="${proj.link}" style="color:#333;font-size:10pt;text-decoration:underline;">${proj.link}</a>` : ""}
        </div>
        <div class="proj-desc">${proj.description}</div>
        ${proj.techStack.length > 0 ? `<div class="proj-tech">${proj.techStack.join("  •  ")}</div>` : ""}
        <ul>
          ${proj.highlights.map((h) => `<li>${h}</li>`).join("\n          ")}
        </ul>
      </div>`
          )
          .join("\n")
      : "";

  // Build contact line — only include non-empty, non-placeholder fields
  const contactParts = [
    data.header.email,
    data.header.phone,
    data.header.address,
    data.header.linkedin,
  ].filter((p) => !isMissing(p));

  const contactHtml = contactParts.join(` <span>|</span> `);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Times New Roman', Times, serif;
      font-size: 10.5pt;
      line-height: 1.4;
      color: #000;
      padding: 0.75in 1in;
    }
    .header {
      text-align: center;
      margin-bottom: 12pt;
    }
    .header h1 {
      font-size: 18pt;
      font-weight: bold;
      letter-spacing: 1pt;
      text-transform: uppercase;
      margin-bottom: 4pt;
    }
    .header .contact {
      font-size: 10pt;
      color: #333;
    }
    .header .contact span { margin: 0 6pt; }
    .section { margin-bottom: 10pt; }
    .section-title {
      font-size: 11pt;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: 0.5pt;
      border-bottom: 1.5pt solid #000;
      padding-bottom: 2pt;
      margin-bottom: 6pt;
    }
    .summary { font-size: 10.5pt; margin-bottom: 6pt; }
    .experience-entry { margin-bottom: 8pt; }
    .exp-header {
      display: flex;
      justify-content: space-between;
      font-size: 10.5pt;
    }
    .exp-date { white-space: nowrap; }
    .exp-role { margin: 2pt 0 4pt; font-size: 10.5pt; }
    ul {
      margin-left: 18pt;
      margin-top: 2pt;
    }
    li {
      margin-bottom: 2pt;
      font-size: 10.5pt;
    }
    .skills-list {
      font-size: 10.5pt;
    }
    .education-entry { margin-bottom: 6pt; }
    .edu-header {
      display: flex;
      justify-content: space-between;
      font-size: 10.5pt;
    }
    .edu-year { white-space: nowrap; }
    .project-entry { margin-bottom: 8pt; }
    .proj-header {
      display: flex;
      justify-content: space-between;
      font-size: 10.5pt;
    }
    .proj-desc { font-size: 10.5pt; font-style: italic; margin: 2pt 0; }
    .proj-tech { font-size: 9.5pt; color: #555; margin-bottom: 2pt; }
  </style>
</head>
<body>
  <div class="header">
    <h1>${data.header.name}</h1>
    <div class="contact">${contactHtml}</div>
  </div>

  <div class="section">
    <div class="section-title">Summary</div>
    <p class="summary">${data.summary}</p>
  </div>

  <div class="section">
    <div class="section-title">Experience</div>
    ${experienceHtml}
  </div>

  <div class="section">
    <div class="section-title">Skills</div>
    <p class="skills-list">${data.skills.join("  •  ")}</p>
  </div>

  ${validEducation.length > 0 ? `<div class="section">
    <div class="section-title">Education</div>
    ${educationHtml}
  </div>` : ""}

  ${
    projectsHtml
      ? `<div class="section">
    <div class="section-title">Projects</div>
    ${projectsHtml}
  </div>`
      : ""
  }
</body>
</html>`;
};

/**
 * Generates a PDF buffer from resume data using Puppeteer.
 */
export const generateResumePdf = async (resumeData: ResumeOutput): Promise<Buffer> => {
  // Dynamic import to avoid breaking if puppeteer isn't installed
  const puppeteer = await import("puppeteer");

  const html = buildResumeHtml(resumeData);

  const browser = await puppeteer.default.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
      format: "Letter",
      printBackground: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
    });

    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
};

// ─────────────────────────────────────────────────────────────
// Resume Persistence (Firestore)
// ─────────────────────────────────────────────────────────────

const USERS_COLLECTION = "users";

/**
 * Saves resume data to the user's Firestore document.
 */
export const saveResumeData = async (
  userId: string,
  resumeData: ResumeDataServer
): Promise<void> => {
  const userRef = db.collection(USERS_COLLECTION).doc(userId);
  const snapshot = await userRef.get();

  if (!snapshot.exists) {
    throw new Error(`User ${userId} not found`);
  }

  await userRef.update({
    resumeData,
    updatedAt: new Date(),
  });

  logger.success(`Resume data saved for user ${userId}`);
};

/**
 * Gets saved resume data from the user's Firestore document.
 */
export const getSavedResumeData = async (userId: string): Promise<ResumeDataServer | null> => {
  const userRef = db.collection(USERS_COLLECTION).doc(userId);
  const snapshot = await userRef.get();

  if (!snapshot.exists) {
    throw new Error(`User ${userId} not found`);
  }

  const data = snapshot.data()!;
  return data.resumeData || null;
};

/**
 * Returns the public URL for a locally uploaded resume file.
 */
export const getUploadedResumeUrl = (filename: string): string => {
  const port = config.port;
  return `http://localhost:${port}/uploads/resumes/${filename}`;
};

/**
 * Extracts text from a PDF buffer using pdf-parse.
 */
export const extractTextFromPdf = async (pdfBuffer: Buffer): Promise<string> => {
  const mod = await import("pdf-parse");
  const PDFParseCtor =
    (mod as { PDFParse?: new (input: { data: Buffer }) => { getText(): Promise<{ text?: string }>; destroy(): Promise<void> } })
      .PDFParse ??
    (mod as { default?: { PDFParse?: new (input: { data: Buffer }) => { getText(): Promise<{ text?: string }>; destroy(): Promise<void> } } })
      .default?.PDFParse;

  if (!PDFParseCtor) {
    throw new Error(`pdf-parse import failed: module shape is ${JSON.stringify(Object.keys(mod))}`);
  }

  const parser = new PDFParseCtor({ data: pdfBuffer });

  try {
    const result = await parser.getText();
    return result.text ?? "";
  } finally {
    await parser.destroy();
  }
};

/**
 * Generates a job-tailored resume using the Resume Builder agent.
 * The prompt includes job context so the AI adapts the resume content.
 */
export const generateJobTailoredResumeContent = async (
  userId: string,
  jobPostingId: string
): Promise<ResumeOutput> => {
  const user = await authService.getUserById(userId);
  if (!user) throw new Error(`User ${userId} not found`);

  const job = await jobService.getJobPostingById(jobPostingId);
  if (!job) throw new Error(`Job posting ${jobPostingId} not found`);

  logger.info(
    `Generating job-tailored resume for user ${userId} → job "${job.title}" (${jobPostingId})`
  );

  // Build the base candidate prompt + append job context
  const basePrompt = buildResumePrompt(user);
  const jobContext = `\n\n## TARGET JOB POSTING\n**Title:** ${job.title}\n**Company:** ${job.companyName}\n**Description:** ${job.description}\n**Required Skills:** [${(job.requiredSkills || []).join(", ")}]\n**Role Level:** ${job.roleLevel || "Not specified"}\n${job.responsibilities ? `**Responsibilities:**\n${job.responsibilities.map((r: string) => `  • ${r}`).join("\n")}` : ""}\n${job.requirements ? `**Requirements:**\n${job.requirements.map((r: string) => `  • ${r}`).join("\n")}` : ""}\n\n## TAILORING INSTRUCTIONS\nAdapt this resume specifically for the above job posting:\n- Emphasize skills and experience most relevant to the job requirements.\n- Rewrite bullet points to highlight achievements that match the role.\n- Order skills so the most job-relevant ones appear first.\n- Tailor the professional summary to target this specific role and company.\n- Keep ALL real data — do not invent experience, but reframe existing content for maximum relevance.`;

  const sessionService = new InMemorySessionService();
  const session = await sessionService.createSession({
    appName: "ccs_days_resume_tailored",
    userId,
  });

  const runner = new Runner({
    agent: resumeAgent,
    appName: "ccs_days_resume_tailored",
    sessionService,
  });

  let stateOutput: unknown = null;
  let responseText = "";

  const run = runner.runAsync({
    userId,
    sessionId: session.id,
    newMessage: {
      role: "user",
      parts: [{ text: basePrompt + jobContext }],
    },
  });

  for await (const event of run) {
    if (event.author === "user") continue;
    if (event.actions?.stateDelta?.resume_output) {
      stateOutput = event.actions.stateDelta.resume_output;
    }
    if (event.content?.parts) {
      for (const part of event.content.parts) {
        if (part.text) responseText += part.text;
      }
    }
  }

  let rawParsed: unknown;
  if (stateOutput) {
    rawParsed = typeof stateOutput === "string" ? JSON.parse(stateOutput) : stateOutput;
  } else if (responseText) {
    let cleanJson = responseText.trim();
    if (cleanJson.startsWith("```")) {
      cleanJson = cleanJson.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?\s*```$/, "");
    }
    rawParsed = JSON.parse(cleanJson);
  } else {
    throw new Error("Resume agent returned no usable response");
  }

  const validated = ResumeOutputSchema.parse(rawParsed);
  logger.success(`Job-tailored resume generated for user ${userId} → job ${jobPostingId}`);
  return validated;
};

export const resumeService = {
  generateResumeContent,
  generateJobTailoredResumeContent,
  reviewResumeForJob,
  generateResumePdf,
  saveResumeData,
  getSavedResumeData,
  getUploadedResumeUrl,
  extractTextFromPdf,
};
