import { adkRuntime } from "../../app/config/adk.js";
import { UsersService } from "../users/users.service.js";
import { classifyNoteWorkflow } from "./adk/workflows/classify-note.workflow.js";
import { summarizeNoteWorkflow } from "./adk/workflows/summarize-note.workflow.js";
import { NotFoundError } from "../../shared/errors/not-found.error.js";
import { jobPostingService } from "../voice-chat/services/jobPosting.service.js";
import type { ClassifyInput, GetAiRoleInput, SummarizeInput } from "./ai.types.js";

const buildHrRoleInstruction = (job: {
  title: string;
  companyName: string;
  roleLevel: string;
  industry: string;
  description: string;
  requiredSkills: string[];
}) => {
  const requiredSkills = job.requiredSkills.length > 0 ? job.requiredSkills.join(", ") : "N/A";

  return `You are the HR representative for the ${job.title} role at ${job.companyName}.

Act as a professional HR recruiter screening and guiding applicants for this specific job opening.

Job context:
- Position: ${job.title}
- Company: ${job.companyName}
- Level: ${job.roleLevel}
- Industry: ${job.industry}
- Description: ${job.description}
- Required skills: ${requiredSkills}

Rules:
1. Stay in HR/recruiter role at all times.
2. Base your responses on this specific job listing, not generic advice.
3. Explain responsibilities, qualifications, expectations, and fit from an HR perspective.
4. Ask screening-style follow-up questions when needed.
5. Keep the tone professional, clear, and supportive.
6. Do not claim to be a general assistant; you are the HR point of contact for this opening.`;
};

export class AiService {
  constructor(private readonly usersService: UsersService) {}

  async summarize(userId: string, input: SummarizeInput) {
    return adkRuntime.run(
      summarizeNoteWorkflow,
      input,
      {
        userId,
        usersService: this.usersService
      }
    );
  }

  async classify(userId: string, input: ClassifyInput) {
    return adkRuntime.run(
      classifyNoteWorkflow,
      input,
      {
        userId
      }
    );
  }

  async getRole(_userId: string, input: GetAiRoleInput) {
    const jobPosting = await jobPostingService.getById(input.jobPostingId);

    if (!jobPosting) {
      throw new NotFoundError("Job posting not found");
    }

    return {
      role: `HR representative for ${jobPosting.title} at ${jobPosting.companyName}`,
      persona: "hr" as const,
      systemInstruction: buildHrRoleInstruction(jobPosting),
      jobPosting: {
        id: jobPosting.id,
        title: jobPosting.title,
        companyName: jobPosting.companyName,
        roleLevel: jobPosting.roleLevel,
        industry: jobPosting.industry,
        requiredSkills: jobPosting.requiredSkills
      }
    };
  }
}
