import { adkRuntime } from "../../app/config/adk.js";
import { UsersService } from "../users/users.service.js";
import { classifyNoteWorkflow } from "./adk/workflows/classify-note.workflow.js";
import { summarizeNoteWorkflow } from "./adk/workflows/summarize-note.workflow.js";
import type { ClassifyInput, SummarizeInput } from "./ai.types.js";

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
}
